import { editorial } from "./content";
import photos from "./photos.json";
import { internalLinks } from "./internal-links";

export const siteOrigin = "https://contacarro.com";
export const articleUrl = (slug: string) => `/blog/${slug}/`;

function slugify(title: string) {
  return title.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const covers: Record<string, { src: string; alt: string; author: string; href: string }> = photos;

const references: Record<string, { label: string; href: string }> = {
  "Financiamento do carro": { label: "Banco Central: empréstimos, financiamentos e custo efetivo total", href: "https://www.bcb.gov.br/meubc/faqs/s/emprestimos-e-financiamentos" },
  "Documentos do carro": { label: "Governo Federal: emissão do documento digital do veículo", href: "https://www.gov.br/pt-br/servicos/emitir-o-certificado-de-registro-e-licenciamento-de-veiculo-digital-crlv-e" },
  "Consumo do carro em km/l": { label: "Inmetro: metodologia e condições de medição do consumo", href: "https://www.gov.br/inmetro/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-conformidade/etiquetagem-para-veiculos-leves/como-obter-informacoes-sobre-metodologia-para-calculo-de-consumo-de-combustivel-pbe-veicular" },
  "Consumo na cidade e na estrada": { label: "Inmetro: metodologia e condições de medição do consumo", href: "https://www.gov.br/inmetro/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-conformidade/etiquetagem-para-veiculos-leves/como-obter-informacoes-sobre-metodologia-para-calculo-de-consumo-de-combustivel-pbe-veicular" },
  "Consumo do carro piorou": { label: "Inmetro: fatores que alteram o consumo observado pelo motorista", href: "https://www.gov.br/inmetro/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-conformidade/etiquetagem-para-veiculos-leves/como-obter-informacoes-sobre-metodologia-para-calculo-de-consumo-de-combustivel-pbe-veicular" },
};

const catalog = editorial.map((draft) => ({
  ...draft,
  slug: slugify(draft.title),
  cover: covers[draft.photo],
  reference: references[draft.title.split(":")[0]],
}));

export const blogArticles = catalog.map((article) => {
  const destinations = internalLinks[article.slug];
  if (!destinations) throw new Error(`Malha interna ausente: ${article.slug}`);
  return {
    ...article,
    sections: article.sections.map((section, index) => {
      const targetSlug = destinations[index];
      const target = index < 2 ? catalog.find((candidate) => candidate.slug === targetSlug) : undefined;
      if (index < 2 && (!target || target.slug === article.slug)) throw new Error(`Destino interno inválido: ${article.slug}`);
      const contextualLink = target ? { href: articleUrl(target.slug), label: target.title } : undefined;
      let text = section.text;
      if (contextualLink && index === 0) {
        text = text.replace(/Ao guardar comprovantes[\s\S]*$/, `Para completar esta etapa, consulte o guia “${contextualLink.label}”. Use as orientações dele para conferir os registros relacionados, mantendo o mesmo veículo e período de análise.`);
      } else if (contextualLink && index === 1) {
        text = text.replace(/Na próxima conferência[\s\S]*$/, `Se esta comparação mudar sua decisão, consulte também “${contextualLink.label}” antes de fechar o registro.`);
      }
      return { ...section, text, contextualLink };
    }),
  };
});

export type Article = typeof blogArticles[number];
