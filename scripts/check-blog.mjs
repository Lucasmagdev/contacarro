import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';

const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const module = { exports: {} };
  cache.set(file, module.exports);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(js, {
    module, exports: module.exports,
    require: (name) => load(path.resolve(path.dirname(file), name + (path.extname(name) ? '' : '.ts'))),
  }, { filename: file });
  return module.exports;
}

const { blogArticles } = load('src/blog/articles.ts');
const words = (text) => text.trim().split(/\s+/u).filter(Boolean).length;
const problems = [];
const rows = [];
const slugs = new Set();
const incoming = new Map(blogArticles.map(a => [a.slug, 0]));
for (const a of blogArticles) {
  const links = a.sections.flatMap(s => s.contextualLink ? [s.contextualLink] : []);
  if (links.length !== 2 || new Set(links.map(l => l.href)).size !== 2) problems.push(`${a.slug}: esperados dois destinos contextuais distintos`);
  for (const link of links) {
    const slug = link.href.replace(/^\/blog\//, '').replace(/\/$/, '');
    if (!incoming.has(slug) || slug === a.slug) problems.push(`${a.slug}: destino contextual inválido ${link.href}`);
    else incoming.set(slug, incoming.get(slug) + 1);
    if (!a.sections.some(s => s.text.includes(link.label))) problems.push(`${a.slug}: âncora fora do texto`);
  }
}
for (const [slug, count] of incoming) if (!count) problems.push(`${slug}: sem links contextuais recebidos`);
const reached = new Set();
function visit(slug) {
  if (reached.has(slug)) return;
  reached.add(slug);
  for (const s of blogArticles.find(a => a.slug === slug)?.sections ?? []) {
    if (s.contextualLink) visit(s.contextualLink.href.replace(/^\/blog\//, '').replace(/\/$/, ''));
  }
}
visit(blogArticles[0].slug);
if (reached.size !== blogArticles.length) problems.push(`Malha desconectada: ${reached.size}/${blogArticles.length} artigos alcançáveis`);
for (const a of blogArticles) {
  const prose = [a.title, ...a.intro, a.scenario, ...a.sections.flatMap(s => [s.title, s.text, ...(s.items ?? []), s.recommendation ? `${s.recommendation.text} ${s.recommendation.label}` : '']), 'Converse com o ContaCarro', a.next, 'Veja os recursos do ContaCarro', 'Perguntas frequentes', ...a.faq.flat() ].join(' ');
  const count = words(prose);
  rows.push({ slug: a.slug, title: a.title, words: count, description: a.excerpt.length, intro: words(a.intro[0]) });
  const check = (ok, reason) => { if (!ok) problems.push(`${a.slug}: ${reason}`); };
  check(a.title.length <= 60, `título ${a.title.length}`);
  check(a.excerpt.length >= 110 && a.excerpt.length <= 155, `descrição ${a.excerpt.length}`);
  check(words(a.intro[0]) >= 40 && words(a.intro[0]) <= 60, `resposta ${words(a.intro[0])}`);
  check(a.intro.slice(1).every(p => words(p) >= 35), 'contexto curto');
  check(count >= 600 && count <= 700, `palavras ${count}`);
  check(a.faq.length === 3 && a.faq.every(([, answer]) => words(answer) >= 12), 'FAQ curto');
  check(/imagine|hipotético|hipotética/i.test(a.scenario), 'cenário sem sinalização');
  check(a.sections.filter(s => s.items?.length >= 3).length >= 2, 'listas insuficientes');
  check(a.cover && fs.existsSync(`public${a.cover.src}`) && a.cover.alt, 'capa ausente');
  check(!slugs.has(a.slug), 'slug duplicado');
  slugs.add(a.slug);
}
if (process.argv.includes('--server') || process.argv.includes('--live')) {
  const live = process.argv.includes('--live');
  const handler = live ? undefined : (await import(pathToFileURL(path.resolve('.netlify/functions-internal/server/server.mjs')).href)).default;
  const request = (pathname) => live ? fetch('https://contacarro.com' + pathname, { redirect: 'manual' }) : handler(new Request('https://contacarro.com' + pathname));
  for (const [index, a] of blogArticles.entries()) {
    const pathname = `/blog/${a.slug}/`;
    const response = await request(pathname);
    const html = await response.text();
    const check = (ok, reason) => { if (!ok) problems.push(`${a.slug}: ${reason}`); };
    check(response.status === 200, `HTTP ${response.status}`);
    check(response.headers.get('X-ContaCarro-Rendering') === 'server', 'sem comprovação de SSR');
    check(html.includes(`<h1`) && html.includes(a.title), 'título ausente do HTML inicial');
    check(html.includes(`rel="canonical" href="https://contacarro.com${pathname}"`), 'canonical ausente/incorreto');
    check((html.match(/rel="canonical"/g) ?? []).length === 1, 'canonical duplicado');
    const script = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    try {
      const schema = JSON.parse(script ?? '{}');
      check(['Article', 'FAQPage', 'BreadcrumbList'].every(type => schema['@graph']?.some(x => x['@type'] === type)), 'schema incompleto');
      const faq = schema['@graph']?.find(x => x['@type'] === 'FAQPage');
      check(faq?.mainEntity?.length === 3, 'FAQ não renderizado');
    } catch { check(false, 'schema inválido'); }
    const links = [...html.matchAll(/href="(\/blog\/[^"?#]+\/)"/g)].map(m => m[1]).filter(p => p !== pathname);
    check(new Set(links).size >= 3, 'menos de 3 artigos relacionados');
    check(html.includes('href="/#recursos"'), 'link do serviço ausente');
    check(html.includes('name="assunto"') && html.includes(`value="${a.title}"`), 'assunto do formulário não preenchido');
    const body = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
    check((body.match(/data-contextual-link="true"/g) ?? []).length === 2, 'links contextuais ausentes do HTML');
    for (const section of a.sections) {
      if (section.contextualLink) check(body.includes(`href="${section.contextualLink.href}" data-contextual-link="true"`), 'destino contextual não renderizado');
    }
    const text = body.replace(/<(form|figcaption|summary)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim();
    const renderedWords = words(text);
    rows[index].renderedWords = renderedWords;
    check(renderedWords >= 600 && renderedWords <= 700, `HTML com ${renderedWords} palavras`);
    const alias = await request(pathname.slice(0, -1));
    check(alias.status === 301 && alias.headers.get('location')?.endsWith(pathname), 'alias sem redirecionamento 301');
  }
  const missing = await request('/blog/este-artigo-nao-existe/');
  if (missing.status !== 404) problems.push(`Página inexistente responde ${missing.status}, esperado 404`);
}
const report = { count: blogArticles.length, recommendations: blogArticles.filter(a => a.sections.some(s => s.recommendation)).length, rows, problems };
console.log(JSON.stringify(report, null, 2));
if (problems.length) process.exitCode = 1;
