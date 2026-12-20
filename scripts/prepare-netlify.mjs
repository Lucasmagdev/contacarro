import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const publicDir = path.join(root, '.output/public');
const functionDir = path.join(root, '.netlify/functions-internal/server');
const handler = (await import(pathToFileURL(path.join(functionDir, 'main.mjs')).href)).default;
const origin = 'https://contacarro.com';

// A landing e o shell offline também são renderizados no servidor durante o build.
for (const [url, file] of [['/', 'index.html'], ['/app', 'app-shell.html']]) {
  const response = await handler(new Request(origin + url));
  if (!response.ok) throw new Error(`Falha ao gerar ${url}: ${response.status}`);
  const html = await response.text();
  if (!html.includes('<html')) throw new Error(`Resposta sem HTML: ${url}`);
  await fs.writeFile(path.join(publicDir, file), html);
}

// Lote 1 SEO (2026-12-15): 301 por URL exata (com barra final) para os posts reescritos.
const redirects301 = {
  "/blog/abastecimento-parcial-como-registrar-sem-erro/": "/blog/consumo-do-carro-em-km-l-como-medir/",
  "/blog/custo-por-dia-do-carro-como-estimar-para-uso-ocasional/": "/blog/custo-por-km-do-carro-como-calcular/",
  "/blog/carro-flex-como-registrar-a-troca-de-combustivel/": "/blog/gasolina-ou-etanol-como-comparar-pelo-seu-carro/",
  "/blog/combustivel-por-mes-quanto-saiu-do-bolso/": "/blog/gasto-mensal-do-carro-o-que-entra-na-conta/",
  "/blog/fechamento-anual-do-carro-como-reunir-os-meses/": "/blog/gasto-mensal-do-carro-o-que-entra-na-conta/",
  "/blog/lavagem-do-carro-como-entrar-no-orcamento-mensal/": "/blog/gasto-mensal-do-carro-o-que-entra-na-conta/",
  "/blog/multas-do-carro-como-registrar-sem-duplicar-gastos/": "/blog/gasto-mensal-do-carro-o-que-entra-na-conta/",
  "/blog/pedagio-e-estacionamento-como-registrar-no-mes/": "/blog/gasto-mensal-do-carro-o-que-entra-na-conta/"
};

// Artigos passam pelo SSR do Nitro a cada requisição, inclusive para crawlers sem JavaScript.
await fs.writeFile(path.join(functionDir, 'server.mjs'), `
import render from './main.mjs';
const REDIRECTS_301 = ${JSON.stringify(redirects301)};
export const config = {
  name: 'server handler', path: '/*', nodeBundler: 'none', includedFiles: ['**'],
  excludedPath: ['/.netlify/*', '/assets/*', '/blog-capas/*', '/blog-img/*', '/brand/*', '/contato-blog.html', '/sitemap.xml', '/robots.txt'], preferStatic: true,
};
export default async function handler(request) {
  const url = new URL(request.url);
  const destino301 = REDIRECTS_301[url.pathname];
  if (destino301) return new Response(null, { status: 301, headers: { Location: 'https://contacarro.com' + destino301 } });
  if ((url.pathname === '/blog' || url.pathname.startsWith('/blog/')) && !url.pathname.endsWith('/')) {
    url.pathname += '/';
    return new Response(null, { status: 301, headers: { Location: url.href } });
  }
  const response = await render(request);
  if (url.pathname.startsWith('/blog/')) response.headers.set('X-ContaCarro-Rendering', 'server');
  return response;
}
`.trimStart());

const pages = await handler(new Request(origin + '/blog/'));
const indexHtml = await pages.text();
if (!pages.ok) throw new Error(`Índice do blog: ${pages.status}`);
const paths = new Set(['/', '/blog/', '/controle-gastos', '/4-reais', '/carro-em-dia', '/privacidade', '/termos', ...[...indexHtml.matchAll(/href="(\/blog\/[^"?#]+\/)"/g)].map(m => m[1])]);
// 78 guias do catálogo + 1 post no formato "blog padrão" - 8 que já redirecionam (src/blog/redirecionadas-301.ts) + índice + home + 3 páginas de vendas + 2 páginas legais.
const lote3 = JSON.parse(await fs.readFile(path.join(root, "src/blog/lote3.json"), "utf8"));
const esperadas = 78 + lote3.length;
if (paths.size !== esperadas) throw new Error(`Esperadas ${esperadas} URLs (78 base + ${lote3.length} do lote 3); encontradas ${paths.size}`);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...paths].map(p => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile(path.join(publicDir, 'sitemap.xml'), sitemap);
// A antiga regra de SPA não pode interceptar o SSR nem transformar erros em respostas 200.
await fs.writeFile(path.join(publicDir, '_redirects'), '');
console.log(`[Netlify] SSR pronto; sitemap com ${paths.size} URLs; shell offline gerado.`);
