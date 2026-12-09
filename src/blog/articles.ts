import { editorial } from "./content";
import photos from "./photos.json";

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

export const blogArticles = editorial.map((draft) => ({
  ...draft,
  slug: slugify(draft.title),
  cover: covers[draft.photo],
  reference: references[draft.title.split(":")[0]],
}));

export type Article = typeof blogArticles[number];
