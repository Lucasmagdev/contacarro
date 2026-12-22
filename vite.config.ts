import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { articleUrl, blogArticles } from "./src/blog/articles";
import { richArticles } from "./src/blog/rich-articles";

export default defineConfig({
  nitro: {
    preset: "netlify",
    output: { publicDir: ".output/public" },
    // So as 3 paginas de venda (sem dado de usuario, igual pra todo mundo):
    // cache na borda por 10min, revalida em segundo plano por ate 1 dia.
    // Setado aqui (nao so no netlify.toml) porque a Netlify ignora header
    // custom de netlify.toml quando a resposta vem de Function sem o header
    // já presente; definindo na propria funcao, ele prevalece.
    // NAO aplicar em /app nem em outras rotas dinamicas/autenticadas.
    // A tipagem do wrapper @lovable.dev/vite-tanstack-config nao expoe
    // routeRules (so passa as opcoes adiante pro plugin nitro de verdade,
    // que aceita), por isso o `as never` abaixo so silencia o TS aqui.
    ...({
      routeRules: {
        "/carro-em-dia": {
          headers: { "cache-control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
        },
        "/controle-gastos": {
          headers: { "cache-control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
        },
        "/4-reais": {
          headers: { "cache-control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
        },
      },
    } as any),
  },
  tanstackStart: {
    pages: [
      { path: "/blog/" },
      ...blogArticles.map((article) => ({ path: articleUrl(article.slug) })),
      ...richArticles.map((article) => ({ path: articleUrl(article.slug) })),
    ],
    spa: { enabled: false },
    prerender: { enabled: false },
  },
});
