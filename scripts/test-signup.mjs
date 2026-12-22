// Testa o cadastro sem confirmação, banner/reenvio, bloqueio do "Assinar", antispam e origem (utm).
// Todas as chamadas ao Supabase são simuladas: suba o dev com um projeto falso, por exemplo
//   VITE_SUPABASE_URL=https://fake-projeto.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fake npx vite dev --port 4610
//   BASE=http://localhost:4610 node scripts/test-signup.mjs
import { chromium } from "@playwright/test";
import { checkSignup } from "../src/lib/signup-guard.ts";
import { buildOrigin } from "../src/lib/attribution.ts";

const BASE = process.env.BASE ?? "http://localhost:4610";
let failures = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "ok  " : "FALHA"} ${name}${ok ? "" : " " + extra}`); if (!ok) failures++; };

// --- unidade: antispam e origem
check("formato inválido barrado", checkSignup("joao@gmail", "").ok === false);
check("e-mail com espaço barrado", checkSignup("jo ao@gmail.com", "").ok === false);
check("descartável barrado", checkSignup("x@mailinator.com", "").reason === "disposable");
check("honeypot barrado como robô", checkSignup("joao@gmail.com", "ACME").reason === "bot");
check("e-mail normal aceito e normalizado", JSON.stringify(checkSignup("  Joao.Silva@Gmail.com ", "")) === JSON.stringify({ ok: true, email: "joao.silva@gmail.com" }));
const o = buildOrigin("https://contacarro.com/carro-em-dia?utm_source=facebook&utm_campaign=laura&fbclid=x", "https://l.facebook.com/l.php?u=abc");
check("origem com utm, referrer e landing", o.utm_source === "facebook" && o.utm_campaign === "laura" && o.referrer === "https://l.facebook.com/l.php" && o.landing_url.startsWith("https://contacarro.com/carro-em-dia?"), JSON.stringify(o));
check("referrer do próprio site ignorado", buildOrigin("https://contacarro.com/", "https://contacarro.com/blog").referrer === undefined);

// --- fluxo no navegador com Supabase simulado
const USER = { id: "11111111-1111-1111-1111-111111111111", aud: "authenticated", role: "authenticated", email: "novo@gmail.com", email_confirmed_at: new Date().toISOString(), app_metadata: { provider: "email", providers: ["email"] }, user_metadata: { name: "Novo" }, created_at: new Date().toISOString(), last_sign_in_at: new Date().toISOString() };
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const JWT = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600, amr: [{ method: "password", timestamp: 1 }] })}.sig`;
const SESSION = { access_token: JWT, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "r", user: USER };

const browser = await chromium.launch();
const hydrated = (page) => page.waitForFunction(() => { const f = document.querySelector("form"); return f && Object.keys(f).some((k) => k.startsWith("__reactProps")); }, null, { timeout: 30000 });

async function setup({ verified = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const calls = [];
  const leaks = [];
  await context.route(/connect\.facebook\.net|facebook\.com\/tr/, (route) => route.fulfill({ body: "" }));
  await context.route(/supabase\.co/, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (!url.host.startsWith("fake-projeto.")) { leaks.push(req.url()); return route.abort(); }
    const body = req.postData() ? JSON.parse(req.postData()) : null;
    calls.push({ method: req.method(), path: url.pathname, body });
    const json = (data, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(data) });
    if (url.pathname === "/auth/v1/signup") return json({ ...SESSION, user: { ...USER, user_metadata: body.data } });
    if (url.pathname === "/auth/v1/user") return json(USER);
    if (url.pathname === "/auth/v1/otp") return json({});
    if (url.pathname === "/rest/v1/rpc/mark_email_verified") return json(verified);
    if (url.pathname === "/rest/v1/rpc/create_tenant") return json("22222222-2222-2222-2222-222222222222");
    if (url.pathname.startsWith("/rest/v1/tenants")) return json(req.headers()["accept"]?.includes("vnd.pgrst.object") ? { plan: "free", subscription_status: "free" } : [{ plan: "free", subscription_status: "free" }]);
    if (url.pathname.startsWith("/rest/v1/")) return json(req.headers()["accept"]?.includes("vnd.pgrst.object") ? null : []);
    return json({});
  });
  const page = await context.newPage();
  return { context, page, calls, leaks };
}

// 1) Cadastro normal: chega por anúncio, cadastra e entra direto no app
{
  const s = await setup();
  await s.page.goto(BASE + "/?utm_source=facebook&utm_medium=paid&utm_campaign=laura-celular&utm_content=laura", { waitUntil: "load" });
  await s.page.waitForFunction(() => localStorage.getItem("contacarro:origem"));
  // 2ª visita com outra campanha não sobrescreve (first-touch)
  await s.page.goto(BASE + "/carro-em-dia?utm_source=google", { waitUntil: "load" });
  await s.page.goto(BASE + "/entrar?modo=cadastro", { waitUntil: "networkidle" });
  await hydrated(s.page);
  await s.page.getByLabel("Seu nome").fill("Novo");
  await s.page.getByLabel("E-mail").fill("Novo@Gmail.com");
  await s.page.getByLabel("Senha").fill("segredo123");
  await s.page.getByRole("button", { name: "Criar conta grátis" }).last().click();
  await s.page.waitForURL(/\/app/, { timeout: 15000 }).catch(() => {});
  check("cadastro leva direto ao /app", s.page.url().includes("/app"), s.page.url());
  const signup = s.calls.find((c) => c.path === "/auth/v1/signup");
  check("signUp envia e-mail normalizado e nome", signup?.body?.email === "novo@gmail.com" && signup?.body?.data?.name === "Novo", JSON.stringify(signup?.body));
  const origem = signup?.body?.data?.origem;
  check("signUp envia origem first-touch", origem?.utm_source === "facebook" && origem?.utm_campaign === "laura-celular" && origem?.utm_content === "laura" && origem?.landing_url?.includes("/?utm_source=facebook"), JSON.stringify(origem));
  await s.page.waitForSelector("[data-email-banner]", { timeout: 15000 }).catch(() => {});
  check("tenant criado na hora", s.calls.some((c) => c.path === "/rest/v1/rpc/create_tenant"));
  check("banner de confirmação aparece", (await s.page.locator("[data-email-banner]").count()) === 1);
  await s.page.getByRole("button", { name: "Enviar link" }).click();
  await s.page.getByText(/Reenviar em \d+s/).waitFor({ timeout: 5000 }).catch(() => {});
  const otp = s.calls.filter((c) => c.path === "/auth/v1/otp");
  check("envio do link: 1 pedido, sem criar conta", otp.length === 1 && otp[0].body?.email === "novo@gmail.com" && otp[0].body?.create_user === false, JSON.stringify(otp));
  check("botão em espera de 60s", await s.page.getByRole("button", { name: /Reenviar em (59|60)s/ }).isDisabled().catch(() => false));
  await s.page.getByRole("button", { name: /Reenviar em/ }).click({ force: true }).catch(() => {});
  check("não reenvia durante a espera", s.calls.filter((c) => c.path === "/auth/v1/otp").length === 1);
  await s.page.goto(BASE + "/app/planos", { waitUntil: "load" });
  await s.page.waitForSelector("[data-gate=email]", { timeout: 15000 }).catch(() => {});
  check("Assinar bloqueado sem e-mail verificado", (await s.page.locator("[data-gate=email]").count()) > 0 && (await s.page.locator('a[href*="mpago.la"]').count()) === 0);
  check("nenhuma chamada fora do Supabase falso", s.leaks.length === 0, s.leaks.join(","));
  await s.context.close();
}

// 2) Antispam no formulário: descartável e robô não chamam o Supabase
{
  const s = await setup();
  await s.page.goto(BASE + "/entrar?modo=cadastro", { waitUntil: "networkidle" });
  await hydrated(s.page);
  await s.page.getByLabel("Seu nome").fill("Spam");
  await s.page.getByLabel("E-mail").fill("x@mailinator.com");
  await s.page.getByLabel("Senha").fill("segredo123");
  await s.page.getByRole("button", { name: "Criar conta grátis" }).last().click();
  await s.page.getByText("E-mails temporários não são aceitos").waitFor({ timeout: 5000 }).catch(() => {});
  check("descartável: mensagem e nenhum signUp", (await s.page.getByText("E-mails temporários não são aceitos").count()) === 1 && !s.calls.some((c) => c.path === "/auth/v1/signup"));
  await s.page.getByLabel("E-mail").fill("robo@gmail.com");
  await s.page.locator('input[name="empresa"]').fill("ACME", { force: true });
  await s.page.getByRole("button", { name: "Criar conta grátis" }).last().click();
  await s.page.waitForTimeout(800);
  check("honeypot: nenhum signUp", !s.calls.some((c) => c.path === "/auth/v1/signup"));
  check("honeypot invisível (fora da tela)", !(await s.page.locator('input[name="empresa"]').isVisible()) || (await s.page.locator('input[name="empresa"]').boundingBox())?.x < 0);
  await s.context.close();
}

// 3) Já verificado (Google ou link aberto): sem aviso e com "Assinar" liberado
{
  const s = await setup({ verified: true });
  await s.page.addInitScript((session) => localStorage.setItem("contacarro:auth", JSON.stringify(session)), SESSION);
  await s.page.goto(BASE + "/app/planos", { waitUntil: "networkidle" });
  await s.page.waitForSelector('a[href*="mpago.la"]', { timeout: 30000 }).catch(() => {});
  check("verificado: Assinar leva ao Mercado Pago", (await s.page.locator('a[href*="mpago.la"]').count()) > 0 && (await s.page.locator("[data-gate=email]").count()) === 0);
  check("verificado: sem banner", (await s.page.locator("[data-email-banner]").count()) === 0);
  await s.context.close();
}

await browser.close();
console.log(failures ? `\n${failures} falha(s)` : "\ntudo ok");
process.exit(failures ? 1 : 0);
