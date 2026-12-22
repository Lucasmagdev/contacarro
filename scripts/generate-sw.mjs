import { generateSW } from "workbox-build";

const output = ".output/public";

const result = await generateSW({
  globDirectory: output,
  globPatterns: ["**/*.{html,js,css,svg,png,webp,woff2}"],
  globIgnores: ["sw.js", "workbox-*.js", "blog/**", "blog-capas/**"],
  swDest: `${output}/sw.js`,
  navigateFallback: "/app-shell.html",
  // Workbox testa estes regex contra pathname + search (ex.: "/carro-em-dia?utm_source=x").
  // Sem o "\?" como alternativa, uma URL com query string (como um link de anuncio com
  // utm_source) nao batia no denylist e a service worker servia o app-shell.html (SPA) em
  // vez do HTML renderizado no servidor, quebrando a pagina pro visitante com SW antigo.
  navigateFallbackDenylist: [/^\/_serverFn\//, /^\/api\//, /^\/blog(?:\/|\?|$)/, /^\/comecar(?:\/|\?|$)/, /^\/planos(?:\/|\?|$)/, /^\/controle-gastos(?:\/|\?|$)/, /^\/4-reais(?:\/|\?|$)/, /^\/carro-em-dia(?:\/|\?|$)/, /^\/privacidade(?:\/|\?|$)/, /^\/termos(?:\/|\?|$)/,/^\/(?:sitemap\.xml|robots\.txt)(?:\?|$)/],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
});

for (const warning of result.warnings) console.warn(`[PWA] ${warning}`);
console.log(`[PWA] ${result.count} arquivos em cache (${result.size} bytes).`);
