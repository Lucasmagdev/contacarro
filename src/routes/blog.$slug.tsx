import { visual } from '../blog/editorialCases.mjs'
import { createFileRoute, notFound } from "@tanstack/react-router";
import { articleUrl, blogArticles, siteOrigin, type Article } from "../blog/articles";
import { BlogLayout } from "../blog/Layout";
import { richArticles, type RichArticle } from "../blog/rich-articles";

const linkStyle = "font-semibold text-[#15558d] underline underline-offset-4";

function structuredData(article: Article) {
  const url = siteOrigin + articleUrl(article.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", "@id": url + "#artigo", mainEntityOfPage: url, headline: article.title,
        description: article.excerpt, image: siteOrigin + article.cover.src, inLanguage: "pt-BR",
        datePublished: "2026-12-09", dateModified: "2026-12-09",
        author: { "@type": "Organization", name: "ContaCarro", url: siteOrigin },
        publisher: { "@type": "Organization", name: "ContaCarro", url: siteOrigin },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ContaCarro", item: siteOrigin + "/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: siteOrigin + "/blog/" },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
      {
        "@type": "FAQPage", "@id": url + "#perguntas",
        mainEntity: article.faq.map(([name, text]) => ({
          "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
}

function richStructuredData(article: RichArticle) {
  const url = siteOrigin + articleUrl(article.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", "@id": url + "#artigo", mainEntityOfPage: url, headline: article.title,
        description: article.excerpt, image: siteOrigin + article.cover.src, inLanguage: "pt-BR",
        datePublished: article.datePublished, dateModified: article.dateModified,
        author: { "@type": "Organization", name: "ContaCarro", url: siteOrigin },
        publisher: { "@type": "Organization", name: "ContaCarro", url: siteOrigin },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ContaCarro", item: siteOrigin + "/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: siteOrigin + "/blog/" },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
      {
        "@type": "FAQPage", "@id": url + "#perguntas",
        mainEntity: article.faq.map(([name, text]) => ({
          "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
}

export const Route = createFileRoute("/blog/$slug")({
  ssr: true,
  loader: ({ params }) => {
    const article = blogArticles.find(({ slug }) => slug === params.slug) ?? richArticles.find(({ slug }) => slug === params.slug);
    if (!article) throw notFound();
    return article.slug;
  },
  head: ({ loaderData }) => {
    const rich = richArticles.find(({ slug }) => slug === loaderData);
    if (rich) {
      const url = siteOrigin + articleUrl(rich.slug);
      return {
        meta: [
          { title: rich.seoTitle }, { name: "description", content: rich.excerpt },
          { property: "og:type", content: "article" }, { property: "og:url", content: url },
          { property: "og:title", content: rich.seoTitle }, { property: "og:description", content: rich.excerpt },
          { property: "og:image", content: siteOrigin + rich.cover.src },
        ],
        links: [{ rel: "canonical", href: url }],
        scripts: [{ type: "application/ld+json", children: JSON.stringify(richStructuredData(rich)).replace(/</g, "\\u003c") }],
      };
    }
    const article = blogArticles.find(({ slug }) => slug === loaderData);
    if (!article) return {};
    const url = siteOrigin + articleUrl(article.slug);
    return {
      meta: [
        { title: article.title }, { name: "description", content: article.excerpt },
        { property: "og:type", content: "article" }, { property: "og:url", content: url },
        { property: "og:title", content: article.title }, { property: "og:description", content: article.excerpt },
        { property: "og:image", content: siteOrigin + article.cover.src },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(structuredData(article)).replace(/</g, "\\u003c") }],
    };
  },
  component: ArticlePage,
});

function RichArticlePage({ article }: { article: RichArticle }) {
  const related = blogArticles.filter((candidate) => candidate.category === article.category).slice(0, 3);
  return (
    <BlogLayout>
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-14">
        <nav className="mb-6 text-sm text-slate-700" aria-label="Caminho de navegação">
          <a className={linkStyle} href="/">Início</a> <span aria-hidden="true">/</span>{" "}
          <a className={linkStyle} href="/blog/">Blog</a> <span aria-hidden="true">/</span>{" "}
          <span aria-current="page">{article.category}</span>
        </nav>
        <article className="space-y-5">
          <header>
            <h1 className="text-balance text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">{article.title}</h1>
          </header>
          <figure>
            <img className="aspect-[2/1] w-full rounded-2xl object-cover" src={article.cover.src} alt={article.cover.alt} fetchPriority="high" />
            <figcaption className="mt-2 text-sm text-slate-600">Foto de <a className={linkStyle} href={article.cover.href}>{article.cover.author} no Pexels</a></figcaption>
          </figure>
          <div dangerouslySetInnerHTML={{ __html: article.html }} />
        </article>
        <aside className="mt-10 border-t border-slate-300 pt-6" aria-labelledby="leia-tambem">
          <h2 id="leia-tambem" className="text-xl font-bold">Leia também</h2>
          <ul className="mt-3 space-y-2">
            {related.map((item) => <li key={item.slug}><a className={linkStyle} href={articleUrl(item.slug)}>{item.title}</a></li>)}
          </ul>
        </aside>
      </main>
    </BlogLayout>
  );
}

function ArticlePage() {
  const slug = Route.useLoaderData();
  const rich = richArticles.find((candidate) => candidate.slug === slug);
  if (rich) return <RichArticlePage article={rich} />;
  const article = blogArticles.find((candidate) => candidate.slug === slug)!;
  const group = blogArticles.filter((candidate) => candidate.category === article.category);
  const position = group.findIndex((candidate) => candidate.slug === slug);
  const related = [1, 2, 3].map((offset) => group[(position + offset) % group.length]);

  return (
    <BlogLayout>
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-14">
        <nav className="mb-6 text-sm text-slate-700" aria-label="Caminho de navegação">
          <a className={linkStyle} href="/">Início</a> <span aria-hidden="true">/</span>{" "}
          <a className={linkStyle} href="/blog/">Blog</a> <span aria-hidden="true">/</span>{" "}
          <span aria-current="page">{article.category}</span>
        </nav>
        <article className="space-y-5 text-base leading-7 sm:text-[1.08rem] sm:leading-8">
          <header>
            <h1 className="text-balance text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">{article.title}</h1>
          </header>
          <p className="text-lg leading-8 font-medium sm:text-xl">{article.intro[0]}</p>
          <figure>
            <img className="aspect-[2/1] w-full rounded-2xl object-cover" src={article.cover.src} alt={article.cover.alt} fetchPriority="high" />
            <figcaption className="mt-2 text-sm text-slate-600">Foto de <a className={linkStyle} href={article.cover.href}>{article.cover.author} no Pexels</a></figcaption>
          </figure>
          {article.intro.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="rounded-xl border-l-4 border-[#15558d] bg-white p-5">{article.scenario}</p>
          {visual(article.slug) && <div dangerouslySetInnerHTML={{ __html: visual(article.slug) }} />}
          {article.sections.map((section) => (
            <section key={section.title} className="space-y-3 pt-2">
              <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
              {section.text.split("\n").map((paragraph) => {
                const link = section.contextualLink;
                const start = link ? paragraph.indexOf(link.label) : -1;
                return <p key={paragraph}>{link && start >= 0 ? <>{paragraph.slice(0, start)}<a className={linkStyle} href={link.href} data-contextual-link="true">{link.label}</a>{paragraph.slice(start + link.label.length)}</> : paragraph}</p>;
              })}
              {section.items && (
                <ul className="list-disc space-y-2 pl-6">{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
              )}
              {section.recommendation && (
                <p>{section.recommendation.text} <a className={linkStyle} href={section.recommendation.href}>{section.recommendation.label}</a>.</p>
              )}
            </section>
          ))}
          {article.reference && <p className="text-sm">Referência para consulta: <a className={linkStyle} href={article.reference.href}>{article.reference.label}</a>.</p>}
          <section className="space-y-3 pt-2" id="contato">
            <h2 className="text-2xl font-bold tracking-tight">Converse com o ContaCarro</h2>
            <p>{article.next} <a className={linkStyle} href="/#recursos">Veja os recursos do ContaCarro</a>.</p>
            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-bold text-[#15558d]">Abrir formulário de contato</summary>
              <form name="contato-blog" method="POST" action="/contato-blog.html" data-netlify="true" netlify-honeypot="checagem" className="mt-4 grid gap-4 text-sm">
                <input type="hidden" name="form-name" value="contato-blog" />
                <label hidden>Deixe vazio <input name="checagem" tabIndex={-1} autoComplete="off" /></label>
                <label>Assunto <input className="mt-1 block w-full rounded-lg border border-slate-400 p-2" name="assunto" defaultValue={article.title} required maxLength={120} /></label>
                <label>Seu e-mail <input className="mt-1 block w-full rounded-lg border border-slate-400 p-2" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
                <label>Mensagem <textarea className="mt-1 block w-full rounded-lg border border-slate-400 p-2" name="mensagem" rows={4} required maxLength={3000} /></label>
                <button className="justify-self-start rounded-lg bg-[#15558d] px-4 py-2 font-bold text-white" type="submit">Enviar mensagem</button>
              </form>
            </details>
          </section>
          <section className="space-y-3 pt-2" id="perguntas">
            <h2 className="text-2xl font-bold tracking-tight">Perguntas frequentes</h2>
            {article.faq.map(([question, answer]) => (
              <div key={question}>
                <h3 className="font-bold">{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </section>
        </article>
        <aside className="mt-10 border-t border-slate-300 pt-6" aria-labelledby="leia-tambem">
          <h2 id="leia-tambem" className="text-xl font-bold">Leia também</h2>
          <ul className="mt-3 space-y-2">
            {related.map((item) => <li key={item.slug}><a className={linkStyle} href={articleUrl(item.slug)}>{item.title}</a></li>)}
          </ul>
        </aside>
      </main>
    </BlogLayout>
  );
}
