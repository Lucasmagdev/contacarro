import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !publishableKey || !serviceRoleKey) {
  throw new Error("Informe SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY e SUPABASE_SERVICE_ROLE_KEY.");
}

const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const password = `Test-${crypto.randomUUID()}-9a!`;
const users = [];
const tenants = [];

async function createTestClient(label) {
  const email = `rls-${label}-${suffix}@example.com`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (createError) throw createError;
  users.push(created.user.id);

  const client = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  const { data: tenantId, error: tenantError } = await client.rpc("create_tenant", { p_name: `Teste ${label}` });
  if (tenantError) throw tenantError;
  tenants.push(tenantId);
  return { client, tenantId };
}

try {
  const accountA = await createTestClient("a");
  const accountB = await createTestClient("b");

  const { data: vehicle, error: insertError } = await accountA.client
    .from("vehicles")
    .insert({ tenant_id: accountA.tenantId, nickname: "Carro A", make: "Teste", model: "RLS", model_year: 2026 })
    .select("id")
    .single();
  if (insertError) throw insertError;

  const { data: visibleToA, error: readAError } = await accountA.client.from("vehicles").select("id").eq("id", vehicle.id);
  if (readAError || visibleToA.length !== 1) throw new Error("A conta proprietária não conseguiu ler o próprio veículo.");

  const { data: visibleToB, error: readBError } = await accountB.client.from("vehicles").select("id").eq("id", vehicle.id);
  if (readBError || visibleToB.length !== 0) throw new Error("RLS permitiu leitura cruzada entre tenants.");

  const { data: changedByB, error: updateBError } = await accountB.client.from("vehicles").update({ nickname: "Invadido" }).eq("id", vehicle.id).select("id");
  if (updateBError || changedByB.length !== 0) throw new Error("RLS permitiu escrita cruzada entre tenants.");

  const { error: subscriptionError } = await admin.from("billing_subscriptions").insert({
    tenant_id: accountA.tenantId,
    provider: "mercado_pago",
    external_subscription_id: `test-${suffix}`,
    plan_code: "test",
    status: "active",
  });
  if (subscriptionError) throw subscriptionError;

  const { data: billingA, error: billingAError } = await accountA.client.from("billing_subscriptions").select("id");
  const { data: billingB, error: billingBError } = await accountB.client.from("billing_subscriptions").select("id");
  if (billingAError || billingA.length !== 1) throw new Error("A conta proprietária não conseguiu ler a própria assinatura.");
  if (billingBError || billingB.length !== 0) throw new Error("RLS permitiu leitura cruzada de assinatura.");

  console.log("RLS_OK: dados e assinatura isolados entre duas contas.");
} finally {
  for (const id of tenants) await admin.from("tenants").delete().eq("id", id);
  for (const id of users) await admin.auth.admin.deleteUser(id);
}
