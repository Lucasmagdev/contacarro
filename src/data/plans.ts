/** Catálogo dos planos pagos. Os links são os checkouts de assinatura do Mercado Pago. */
export type PlanCode = "personal" | "essential" | "plus" | "pro";
export type Billing = "monthly" | "yearly";

export type PlanOffer = { price: number; checkoutUrl: string };
export type PlanTier = { code: PlanCode; name: string; monthly: PlanOffer; yearly: PlanOffer };

export const PLAN_TIERS: PlanTier[] = [
  {
    code: "personal",
    name: "Pessoal",
    monthly: { price: 10, checkoutUrl: "https://mpago.la/14cVnDU" },
    yearly: { price: 49.9, checkoutUrl: "https://mpago.la/1gGHe1U" },
  },
  {
    code: "essential",
    name: "Empresa Essencial",
    monthly: { price: 29.9, checkoutUrl: "https://mpago.la/2ERtsqr" },
    yearly: { price: 149, checkoutUrl: "https://mpago.la/1ZXReFc" },
  },
  {
    code: "plus",
    name: "Empresa Plus",
    monthly: { price: 59.9, checkoutUrl: "https://mpago.la/1xzdd1f" },
    yearly: { price: 299, checkoutUrl: "https://mpago.la/2KpYtDf" },
  },
  {
    code: "pro",
    name: "Empresa Pro",
    monthly: { price: 99.9, checkoutUrl: "https://mpago.la/1MQXxZ8" },
    yearly: { price: 499, checkoutUrl: "https://mpago.la/2y1gzp4" },
  },
];

export function planName(plan: string): string {
  if (plan === "free") return "Plano gratuito";
  const tier = PLAN_TIERS.find((item) => item.code === plan);
  return tier ? `Plano ${tier.name}` : "Plano gratuito";
}

/** Economia percentual do anual em relação a 12 meses no mensal. */
export function yearlySavingPercent(tier: PlanTier): number {
  const full = tier.monthly.price * 12;
  return Math.round((1 - tier.yearly.price / full) * 100);
}

/** O que os planos pagos liberam além do gratuito. Fonte única: as páginas de vendas e a tela Planos leem daqui. */
export const PAID_BENEFITS = [
  "Mais de um carro na mesma conta (o gratuito tem 1)",
  "Exportar os gastos em planilha (CSV)",
  "Foto do comprovante em cada gasto",
  "Lembretes por WhatsApp e e-mail",
  "Relatório em PDF (mensal e anual)",
  "Histórico ilimitado (grátis: últimos 12 meses)",
] as const;

/** Benefícios anunciados que ainda não existem no app: aparecem com o selo "Em breve" (não prometer como disponível). */
export const SOON_BENEFITS: readonly string[] = [
  "Foto do comprovante em cada gasto",
  "Lembretes por WhatsApp e e-mail",
  "Relatório em PDF (mensal e anual)",
  "Histórico ilimitado (grátis: últimos 12 meses)",
];

/** Plano pago ativo (inclui pagamento pendente: o acesso só cai quando a assinatura é cancelada). */
export function isPaidPlan(plan: string, status: string): boolean {
  return plan !== "free" && status !== "canceled" && PLAN_TIERS.some((tier) => tier.code === plan);
}

/** Carros incluídos no plano gratuito. */
export const FREE_VEHICLE_LIMIT = 1;

/** Plano Pessoal: base das ofertas em páginas de venda e no cadastro. */
export function personalOffer() {
  const tier = PLAN_TIERS.find((item) => item.code === "personal");
  if (!tier) throw new Error("Plano Pessoal não encontrado");
  return { monthly: tier.monthly.price, yearly: tier.yearly.price, yearlyPerMonth: tier.yearly.price / 12 };
}
