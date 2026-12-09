import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { articleUrl, blogArticles } from "./src/blog/articles";

export default defineConfig({
  nitro: {
    preset: "netlify",
    output: { publicDir: ".output/public" },
  },
  tanstackStart: {
    pages: [
      { path: "/blog/" },
      ...blogArticles.map((article) => ({ path: articleUrl(article.slug) })),
    ],
    spa: { enabled: false },
    prerender: { enabled: false },
  },
});
