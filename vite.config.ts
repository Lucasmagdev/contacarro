import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Fixa o preset: sem isso o Nitro detecta a Netlify e gera .netlify/functions,
  // o que quebra o prerender. Saída estática fica em .output/public.
  nitro: { preset: "cloudflare-module" },
  tanstackStart: {
    spa: {
      enabled: true,
      maskPath: "/app",
      prerender: {
        outputPath: "/index.html",
        crawlLinks: true,
      },
    },
    prerender: {
      enabled: true,
      crawlLinks: true,
      failOnError: true,
    },
  },
});
