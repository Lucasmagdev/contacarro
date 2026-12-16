import { createFileRoute } from "@tanstack/react-router";
import { articleUrl, blogArticles, siteOrigin } from "../blog/articles";
import { BlogLayout } from "../blog/Layout";
import { redirecionadas301 } from "../blog/redirecionadas-301";
import { richArticles } from "../blog/rich-articles";

const description = "Guias do ContaCarro para entender os gastos do carro, controlar abastecimentos, organizar manutenção e decidir com seus próprios números.";

export const Route = createFileRoute("/blog/")({
  ssr: true,
  head: () => ({
    meta: [{ title: "Blog ContaCarro | Guias para motoristas" }, { name: "description", content: description }],
    links: [{ rel: "canonical", href: `${siteOrigin}/blog/` }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  type Card = { slug: string; title: string; excerpt: string; category: string; cover: { src: string } };
  const categories = new Map<string, Card[]>();
  // Post rico com o mesmo slug de um post do catálogo substitui o card (sem duplicar).
  const richBySlug = new Map(richArticles.map((article) => [article.slug, article]));
  const merged = [
    ...richArticles.filter((article) => !blogArticles.some(({ slug }) => slug === article.slug)),
    ...blogArticles.map((article) => richBySlug.get(article.slug) ?? article),
  ];
  for (const article of merged.filter(({ slug }) => !redirecionadas301.has(slug)) as Card[]) {
    const group = categories.get(article.category) ?? [];
    group.push(article);
    categories.set(article.category, group);
  }
  return (
    <BlogLayout>
      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Blog ContaCarro</h1>
        <p className="mt-4 max-w-xl text-lg text-slate-700">{description}</p>
        {[...categories].map(([category, articles]) => (
          <section key={category} className="mt-12">
            <h2 className="mb-5 text-2xl font-bold">{category}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <li key={article.slug} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <a className="group block h-full" href={articleUrl(article.slug)}>
                    <img className="aspect-[2/1] w-full object-cover" src={article.cover.src} alt="" loading="lazy" />
                    <div className="p-5">
                      <h3 className="font-bold group-hover:underline">{article.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-700">{article.excerpt}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </BlogLayout>
  );
}
