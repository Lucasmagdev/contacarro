import type { ExpenseCategory } from "@/data/types";

/** Um mês fictício de um carro, fixo (não depende da data de hoje) para a landing não mudar entre servidor e cliente. */
export type StoryEvent = { day: number; title: string; kind: string; category: ExpenseCategory; amount: number };

export const STORY_EVENTS: StoryEvent[] = [
  { day: 2, title: "Posto do Bairro", kind: "Abastecimento", category: "fuel", amount: 248.7 },
  { day: 5, title: "Porto Seguro · parcela", kind: "Seguro", category: "documents", amount: 189.9 },
  { day: 7, title: "Troca de óleo e filtro", kind: "Manutenção", category: "maintenance", amount: 498 },
  { day: 9, title: "BR Mania Jardins", kind: "Abastecimento", category: "fuel", amount: 231.4 },
  { day: 12, title: "Estacionamento Shopping", kind: "Estacionamento", category: "fines", amount: 24 },
  { day: 15, title: "Lava-rápido Brilho", kind: "Lavagem", category: "maintenance", amount: 55 },
  { day: 18, title: "Sem Parar", kind: "Pedágio", category: "fines", amount: 61.3 },
  { day: 21, title: "Posto do Bairro", kind: "Abastecimento", category: "fuel", amount: 254.1 },
  { day: 24, title: "Multa por velocidade", kind: "Multa", category: "fines", amount: 130.16 },
  { day: 28, title: "BR Mania Jardins", kind: "Abastecimento", category: "fuel", amount: 239.85 },
];

export const STORY_DAYS = 30;
export const STORY_KM = 1180;
export const STORY_TOTAL = STORY_EVENTS.reduce((sum, e) => sum + e.amount, 0);
/** Escala fixa do velocímetro, para o ponteiro não "pular" quando o total cresce. */
export const STORY_GAUGE_MAX = 2500;

/** Cores de texto sobre o fundo noturno da landing (as de `categories.ts` são para fundo claro). */
export const NIGHT_FG: Record<ExpenseCategory, string> = {
  fuel: "#8eb0ff",
  maintenance: "#ffc555",
  documents: "#34d399",
  fines: "#ff8f75",
};
