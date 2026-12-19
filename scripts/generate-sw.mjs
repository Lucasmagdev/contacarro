import { generateSW } from "workbox-build";

const output = ".output/public";

const result = await generateSW({
  globDirectory: output,
  globPatterns: ["**/*.{html,js,css,svg,png,webp,woff2}"],
  globIgnores: ["sw.js", "workbox-*.js", "blog/**", "blog-capas/**"],
  swDest: `${output}/sw.js`,
  navigateFallback: "/app-shell.html",
  navigateFallbackDenylist: [/^\/_serverFn\//, /^\/api\//, /^\/blog(?:\/|$)/, /^\/comecar(?:\/|$)/, /^\/planos(?:\/|$)/, /^\/controle-gastos(?:\/|$)/, /^\/4-reais(?:\/|$)/, /^\/carro-em-dia(?:\/|$)/, /^\/privacidade(?:\/|$)/, /^\/termos(?:\/|$)/,/^\/(?:sitemap\.xml|robots\.txt)(?:\?|$)/],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
});

for (const warning of result.warnings) console.warn(`[PWA] ${warning}`);
console.log(`[PWA] ${result.count} arquivos em cache (${result.size} bytes).`);
