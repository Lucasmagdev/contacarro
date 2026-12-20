// Testa o Pixel e o funil das páginas de venda com o SDK do Meta simulado. Uso: BASE=http://localhost:4500 node scripts/test-funnel.mjs
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:4500";
const PIXEL = "2240246666703705";
const PAGES = ["/4-reais", "/controle-gastos", "/carro-em-dia"];
const MOCK = `(function(){var f=window.fbq;window.__fb=[];(f.queue||[]).forEach(function(a){window.__fb.push([].slice.call(a))});f.queue=[];f.callMethod=function(){window.__fb.push([].slice.call(arguments))};})();`;
let failures = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "ok  " : "FALHA"} ${name}${ok ? "" : " " + extra}`); if (!ok) failures++; };

const browser = await chromium.launch();

async function open(path, { clock = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const sdkRequests = [];
  await context.route(/connect\.facebook\.net/, (route) => { sdkRequests.push(route.request().url()); route.fulfill({ contentType: "application/javascript", body: MOCK }); });
  const page = await context.newPage();
  if (clock) await page.clock.install();
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForSelector("h1");
  await page.waitForFunction(() => (window.__fb ?? []).some((c) => c[1] === "PageView"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  return { context, page, sdkRequests };
}
const calls = (page) => page.evaluate(() => (window.__fb ?? []).filter((c) => c[0] === "track" || c[0] === "trackCustom"));
const count = (list, name) => list.filter((c) => c[1] === name).length;

for (const path of PAGES) {
  const slug = path.slice(1);
  const s = await open(path + "?fbclid=AbC123&utm_content=Ramiro&utm_campaign=Camp_1", { clock: true });
  const setup = await s.page.evaluate(() => window.__fb.filter((c) => c[0] === "init" || c[0] === "set"));
  check(`${path} SDK carregado direto, 1 pedido`, s.sdkRequests.length === 1, String(s.sdkRequests.length));
  check(`${path} init único com o ID`, setup.filter((c) => c[0] === "init").length === 1 && JSON.stringify(setup).includes(PIXEL), JSON.stringify(setup));
  check(`${path} sem banner de consentimento`, (await s.page.locator('[data-consent]').count()) === 0);
  await s.page.evaluate(() => { document.getElementById("planos")?.scrollIntoView({ block: "center" }); });
  await s.page.waitForTimeout(500);
  await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await s.page.waitForTimeout(500);
  await s.page.clock.runFor(31000);
  await s.page.waitForTimeout(300);
  await s.page.evaluate(() => document.querySelectorAll('a[data-cta="annual"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault())));
  await s.page.locator('a[data-cta="annual"]').first().click();
  await s.page.locator('a[data-cta="annual"]').first().click();
  await s.page.evaluate(() => { const a = document.createElement("a"); a.id = "wa"; a.style.cssText = "position:fixed;top:0;left:0;z-index:99;background:#fff;color:#000"; a.href = "https://wa.me/5500000000000"; a.textContent = "wa"; a.addEventListener("click", (e) => e.preventDefault()); document.body.appendChild(a); });
  await s.page.click("#wa"); await s.page.click("#wa");
  // rolar de novo e esperar mais não repete nada
  await s.page.evaluate(() => window.scrollTo(0, 0)); await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await s.page.clock.runFor(31000);
  const list = await calls(s.page);
  for (const name of ["PageView", "ViewContent", "Scroll50", "Scroll90", "Tempo30s", "Contact", "InitiateCheckout"]) check(`${path} ${name} exatamente 1x`, count(list, name) === 1, JSON.stringify(list.map((c) => c[1])));
  check(`${path} nenhum evento extra (Purchase etc.)`, list.length === 7, String(list.length));
  check(`${path} personalizados via trackCustom`, ["Scroll50", "Scroll90", "Tempo30s"].every((n) => list.find((c) => c[1] === n)?.[0] === "trackCustom"));
  check(`${path} padrão via track`, ["PageView", "ViewContent", "Contact", "InitiateCheckout"].every((n) => list.find((c) => c[1] === n)?.[0] === "track"));
  check(`${path} personagem=ramiro e campanha=camp_1`, list.every((c) => c[2]?.personagem === "ramiro" && c[2]?.campanha === "camp_1"), JSON.stringify(list[0]));
  check(`${path} query/fbclid não copiados`, !JSON.stringify(list).includes("AbC123") && !JSON.stringify(list).includes("fbclid"));
  await s.context.close();

  // Sem UTM: criativo = slug da página
  const plain = await open(path);
  const pl = await calls(plain.page);
  check(`${path} sem UTM: personagem=${slug}`, pl.length > 0 && pl.every((c) => c[2]?.personagem === slug), JSON.stringify(pl[0]));
  await plain.context.close();
}

// Caminho em maiúsculas/barra extra: continua um único init (o snippet global não duplica)
for (const p of ["/4-REAIS", "/4-reais/"]) {
  const s = await open(p);
  const init = await s.page.evaluate(() => window.__fb.filter((c) => c[0] === "init").length);
  const pv = count(await calls(s.page), "PageView");
  check(`${p} 1 init e 1 PageView`, init === 1 && pv === 1, `init=${init} pv=${pv}`);
  await s.context.close();
}

// Atribuição: ordem, duplicados, desconhecidos (página funciona, personagem = slug)
const cases = [
  ["?utm_content=ramiro&fbclid=x", "ramiro"],
  ["?fbclid=x&utm_campaign=c1&utm_content=andressa", "andressa"],
  ["?utm_content=a&utm_content=b", "4-reais"],
  ["?utm_content=ramiro&foo=1", "4-reais"],
  ["?utm_content=<script>", "4-reais"],
  ["?utm_content=" + "x".repeat(60), "4-reais"],
];
for (const [query, expected] of cases) {
  const s = await open("/4-reais" + query);
  const list = await calls(s.page);
  check(`atribuição ${query.slice(0, 50)} -> ${expected}`, list.length > 0 && list[0][2]?.personagem === expected, JSON.stringify(list[0]));
  check(`atribuição ${query.slice(0, 30)} página funciona`, await s.page.locator("h1").isVisible());
  await s.context.close();
}

await browser.close();
console.log(failures ? `\n${failures} falha(s)` : "\nTodos os testes passaram");
process.exit(failures ? 1 : 0);
