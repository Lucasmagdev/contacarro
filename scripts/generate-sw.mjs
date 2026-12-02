import { generateSW } from "workbox-build";

const output = ".output/public";

const result = await generateSW({
  globDirectory: output,
  globPatterns: ["**/*.{html,js,css,svg,png,webp,woff2}"],
  globIgnores: ["sw.js", "workbox-*.js"],
  swDest: `${output}/sw.js`,
  navigateFallback: "/index.html",
  navigateFallbackDenylist: [/^\/_serverFn\//, /^\/api\//],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
});

for (const warning of result.warnings) console.warn(`[PWA] ${warning}`);
console.log(`[PWA] ${result.count} arquivos em cache (${result.size} bytes).`);
