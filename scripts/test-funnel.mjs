// Testa a medição das páginas de venda com o SDK do Meta simulado. Uso: BASE=http://localhost:4500 node scripts/test-funnel.mjs
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:4500";
const PAGES = ["/4-reais", "/controle-gastos", "/carro-em-dia"];
const MOCK = `(function(){var f=window.fbq;window.__fb=[];(f.queue||[]).forEach(function(a){window.__fb.push([].slice.call(a))});f.queue=[];f.callMethod=function(){window.__fb.push([].slice.call(arguments))};})();`;
let failures = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "ok  " : "FALHA"} ${name}${ok ? "" : " " + extra}`); if (!ok) failures++; };

const browser = await chromium.launch();

async function open(path, { consent, clock = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const requests = [];
  await context.route(/connect\.facebook\.net/, (route) => { requests.push(route.request().url()); route.fulfill({ contentType: "application/javascript", body: MOCK }); });
  context.on("request", (r) => { if (/facebook\.(net|com)/.test(r.url()) && !/connect\.facebook\.net/.test(r.url())) requests.push(r.url()); });
  if (consent) await context.addInitScript((value) => { try { localStorage.setItem("contacarro:medicao", value); } catch {} }, consent);
  const page = await context.newPage();
  if (clock) await page.clock.install();
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForSelector("h1");
  if (consent !== "granted") await page.waitForSelector('[data-consent="reabrir"]', { timeout: 15000 }).catch(() => {});
  if (consent === "granted") await page.waitForFunction(() => (window.__fb ?? []).some((c) => c[1] === "PageView"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  return { context, page, requests };
}
const calls = (page) => page.evaluate(() => (window.__fb ?? []).filter((c) => c[0] === "track" || c[0] === "trackCustom"));
const names = (list) => list.map((c) => c[1]);
const count = (list, name) => list.filter((c) => c[1] === name).length;

for (const path of PAGES) {
  // 1. Sem escolha: nada carrega, aviso visível
  let s = await open(path);
  check(`${path} sem aceite: SDK não pedido`, s.requests.length === 0, s.requests.join());
  check(`${path} sem aceite: window.fbq inexistente`, (await s.page.evaluate(() => typeof window.fbq)) === "undefined");
  check(`${path} aviso visível`, await s.page.locator('[data-consent="aceitar"]').isVisible());
  check(`${path} sem noscript do pixel`, (await s.page.content()).indexOf("facebook.com/tr") === -1);
  await s.page.mouse.wheel(0, 99999); await s.page.waitForTimeout(500);
  check(`${path} scroll sem aceite não envia`, s.requests.length === 0);
  await s.context.close();

  // 2. Recusar persiste
  s = await open(path);
  await s.page.click('[data-consent="recusar"]');
  await s.page.reload(); await s.page.waitForSelector("h1"); await s.page.waitForTimeout(500);
  check(`${path} recusar: sem SDK e sem aviso depois`, s.requests.length === 0 && !(await s.page.locator('[data-consent="aceitar"]').isVisible()));
  await s.context.close();

  // 3. Aceitar: funil completo, com atribuição
  s = await open(path + "?fbclid=AbC123&utm_content=Ramiro&utm_campaign=Camp_1", { clock: true });
  await s.page.click('[data-consent="aceitar"]');
  await s.page.waitForTimeout(500);
  await s.page.evaluate(() => { document.getElementById("planos")?.scrollIntoView({ block: "center" }); });
  await s.page.waitForTimeout(500);
  await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await s.page.waitForTimeout(500);
  await s.page.clock.runFor(31000);
  await s.page.waitForTimeout(300);
  // CTA de assinatura (abre em nova aba; só queremos o evento) duas vezes + WhatsApp simulado duas vezes
  await s.page.evaluate(() => document.querySelectorAll('a[data-cta="annual"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault())));
  await s.page.locator('a[data-cta="annual"]').first().click();
  await s.page.locator('a[data-cta="annual"]').first().click();
  await s.page.evaluate(() => { const a = document.createElement("a"); a.id = "wa"; a.style.cssText = "position:fixed;top:0;left:0;z-index:99;background:#fff;color:#000"; a.href = "https://wa.me/5500000000000"; a.textContent = "wa"; a.addEventListener("click", (e) => e.preventDefault()); document.body.appendChild(a); });
  await s.page.click("#wa"); await s.page.click("#wa");
  const list = await calls(s.page);
  for (const name of ["PageView", "ViewContent", "Scroll50", "Scroll90", "Tempo30s", "Contact", "InitiateCheckout"]) check(`${path} ${name} exatamente 1x`, count(list, name) === 1, JSON.stringify(names(list)));
  check(`${path} personalizados via trackCustom`, ["Scroll50", "Scroll90", "Tempo30s"].every((n) => list.find((c) => c[1] === n)?.[0] === "trackCustom"));
  check(`${path} padrão via track`, ["PageView", "ViewContent", "Contact", "InitiateCheckout"].every((n) => list.find((c) => c[1] === n)?.[0] === "track"));
  check(`${path} personagem=ramiro e campanha=camp_1`, list.every((c) => c[2]?.personagem === "ramiro" && c[2]?.campanha === "camp_1"), JSON.stringify(list[0]));
  check(`${path} fbclid/query não copiados`, !JSON.stringify(list).includes("AbC123") && !JSON.stringify(list).includes("fbclid"));
  const raw = await s.page.evaluate(() => window.__fb.filter((c) => c[0] === "set" || c[0] === "init" || c[0] === "consent"));
  check(`${path} init com ID, autoConfig off, consent grant`, JSON.stringify(raw).includes("2240246666703705") && JSON.stringify(raw).includes("autoConfig") && JSON.stringify(raw).includes("grant"), JSON.stringify(raw));
  // Reabrir preferências e recusar: para de enviar
  // Reabrir pausa: clique no CTA com o aviso aberto não envia; aceitar de novo não repete eventos
  await s.page.click('[data-consent="reabrir"]');
  const paused = (await calls(s.page)).length;
  await s.page.locator('a[data-cta="annual"]').first().dispatchEvent("click");
  check(`${path} aviso reaberto: não envia`, (await calls(s.page)).length === paused);
  await s.page.click('[data-consent="recusar"]');
  await s.page.click('[data-consent="reabrir"]');
  await s.page.click('[data-consent="aceitar"]');
  await s.page.locator('a[data-cta="annual"]').first().dispatchEvent("click");
  const again = await calls(s.page);
  check(`${path} aceitar→recusar→aceitar não repete PageView/InitiateCheckout`, count(again, "PageView") === 1 && count(again, "InitiateCheckout") === 1, JSON.stringify(names(again)));
  await s.page.click('[data-consent="reabrir"]');
  await s.page.click('[data-consent="recusar"]');
  const before = (await calls(s.page)).length;
  await s.page.locator('a[data-cta="annual"]').first().click();
  check(`${path} recusar depois: não envia mais`, (await calls(s.page)).length === before);
  check(`${path} recusar depois: consent revoke`, (await s.page.evaluate(() => window.__fb.some((c) => c[0] === "consent" && c[1] === "revoke"))));
  await s.context.close();
}

// 3b. Caminho em maiúsculas e barra extra: o Pixel global não pode disparar antes do aceite
for (const p of ["/4-REAIS", "/4-reais/", "/privacidade"]) {
  const s = await open(p);
  check(`${p} sem aceite: nada pedido ao Facebook`, s.requests.length === 0 && (await s.page.evaluate(() => typeof window.fbq)) === "undefined", s.requests.join());
  await s.context.close();
}

// 4. Atribuição: ordem, duplicados, desconhecidos (página funciona, sem personagem)
const cases = [
  ["?utm_content=ramiro&fbclid=x", "ramiro"],
  ["?fbclid=x&utm_campaign=c1&utm_content=andressa", "andressa"],
  ["?utm_content=a&utm_content=b", "4-reais"],
  ["?utm_content=ramiro&foo=1", "4-reais"],
  ["?utm_content=<script>", "4-reais"],
  ["?utm_content=" + "x".repeat(60), "4-reais"], ["", "4-reais"],
];
for (const [query, expected] of cases) {
  const s = await open("/4-reais" + query, { consent: "granted" });
  const list = await calls(s.page);
  check(`atribuição ${query.slice(0, 50)} -> ${expected ?? "caminho"}`, list.length > 0 && list[0][2]?.personagem === expected, JSON.stringify(list[0]));
  check(`atribuição ${query.slice(0, 30)} página funciona`, await s.page.locator("h1").isVisible());
  await s.context.close();
}

await browser.close();
console.log(failures ? `\n${failures} falha(s)` : "\nTodos os testes passaram");
process.exit(failures ? 1 : 0);
