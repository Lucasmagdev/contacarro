// Webhook do Mercado Pago (assinaturas). Valida a assinatura, consulta o estado
// real na API do Mercado Pago e aplica via RPC restrita ao service_role.
// Secrets: MP_ACCESS_TOKEN, MP_WEBHOOK_SECRET (SUPABASE_URL e
// SUPABASE_SERVICE_ROLE_KEY são injetados pelo Supabase).
import { createClient } from "npm:@supabase/supabase-js@2";

type PlanInfo = { code: string; base: string; amount: number; frequency: number; unit: string };

// preapproval_plan_id -> plano. O valor é conferido contra a API antes de liberar acesso.
const PLANS: Record<string, PlanInfo> = {
  "0e5b401ec9844eefbe31c1076e497b54": { code: "personal_monthly", base: "personal", amount: 10, frequency: 1, unit: "months" },
  "88a7290d14764e3dbd218dcb728ee363": { code: "personal_yearly", base: "personal", amount: 49.9, frequency: 12, unit: "months" },
  "ca83e866d58544f3889279777b26ebff": { code: "essential_monthly", base: "essential", amount: 29.9, frequency: 1, unit: "months" },
  "b06c1fc9257f43d4b74d4ae1406f2e90": { code: "essential_yearly", base: "essential", amount: 149, frequency: 12, unit: "months" },
  "7d35e22656a24b628739f8da795cddc4": { code: "plus_monthly", base: "plus", amount: 59.9, frequency: 1, unit: "months" },
  "9675757320324a3ea3d7aa0ad3d1ec55": { code: "plus_yearly", base: "plus", amount: 299, frequency: 12, unit: "months" },
  "4b99340d04144ec997be52f4218957e8": { code: "pro_monthly", base: "pro", amount: 99.9, frequency: 1, unit: "months" },
  "ab31927bab80464688d2e4ade60de0d3": { code: "pro_yearly", base: "pro", amount: 499, frequency: 12, unit: "months" },
};

const STATUS_MAP: Record<string, string> = {
  authorized: "active",
  pending: "pending",
  paused: "past_due",
  cancelled: "canceled",
};

const MP_API = "https://api.mercadopago.com";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifySignature(req: Request, dataId: string, secret: string): Promise<boolean> {
  const header = req.headers.get("x-signature") ?? "";
  const requestId = req.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const [k, ...v] = p.trim().split("=");
      return [k, v.join("=")];
    }),
  );
  if (!parts.ts || !parts.v1 || !dataId) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  const expected = await hmacHex(secret, `id:${id};request-id:${requestId};ts:${parts.ts};`);
  return safeEqual(expected, parts.v1);
}

async function mpGet(path: string, token: string) {
  const res = await fetch(`${MP_API}${path}`, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Mercado Pago ${path} respondeu ${res.status}`);
  return await res.json();
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const token = Deno.env.get("MP_ACCESS_TOKEN");
  const secret = Deno.env.get("MP_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!token || !secret || !supabaseUrl || !serviceKey) {
    console.error("mp-webhook: secrets ausentes");
    return json({ error: "not_configured" }, 500);
  }

  let body: { id?: string | number; type?: string; data?: { id?: string | number } };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_body" }, 400);
  }

  const url = new URL(req.url);
  const dataId = String(url.searchParams.get("data.id") ?? body.data?.id ?? "");
  const type = String(body.type ?? url.searchParams.get("type") ?? "");

  if (!(await verifySignature(req, dataId, secret))) {
    return json({ error: "invalid_signature" }, 401);
  }

  // Só assinaturas interessam. Outros eventos (payment, planos) são reconhecidos e ignorados.
  if (type !== "subscription_preapproval" && type !== "subscription_authorized_payment") {
    return json({ ok: true, ignored: type });
  }

  try {
    let preapprovalId = dataId;
    if (type === "subscription_authorized_payment") {
      const payment = await mpGet(`/authorized_payments/${dataId}`, token);
      preapprovalId = String(payment.preapproval_id ?? "");
      if (!preapprovalId) return json({ ok: true, ignored: "sem_preapproval" });
    }

    const sub = await mpGet(`/preapproval/${preapprovalId}`, token);
    const plan = PLANS[String(sub.preapproval_plan_id ?? "")];
    if (!plan) {
      console.error("mp-webhook: plano desconhecido", sub.preapproval_plan_id);
      return json({ ok: true, ignored: "plano_desconhecido" });
    }

    const rec = sub.auto_recurring ?? {};
    if (
      Number(rec.transaction_amount) !== plan.amount ||
      Number(rec.frequency) !== plan.frequency ||
      rec.frequency_type !== plan.unit
    ) {
      console.error("mp-webhook: valor/periodicidade não confere com o plano", plan.code);
      return json({ ok: true, ignored: "plano_divergente" });
    }

    const status = STATUS_MAP[String(sub.status)];
    if (!status) return json({ ok: true, ignored: `status_${sub.status}` });

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const { data, error } = await supabase.rpc("billing_apply_mp_subscription", {
      p_event_id: String(body.id ?? `${type}:${dataId}:${sub.status}:${sub.last_modified ?? ""}`),
      p_event_type: type,
      p_payload: { type, data_id: dataId, preapproval_id: preapprovalId, status: sub.status },
      p_payer_email: sub.payer_email ?? null,
      p_external_subscription_id: String(sub.id),
      p_external_customer_id: sub.payer_id ? String(sub.payer_id) : null,
      p_plan_code: plan.code,
      p_base_plan: plan.base,
      p_status: status,
      p_period_ends_at: sub.next_payment_date ?? null,
    });
    if (error) throw error;

    return json({ ok: true, result: data });
  } catch (err) {
    console.error("mp-webhook:", err instanceof Error ? err.message : err);
    // 500 faz o Mercado Pago reenviar a notificação.
    return json({ error: "processing_failed" }, 500);
  }
});
