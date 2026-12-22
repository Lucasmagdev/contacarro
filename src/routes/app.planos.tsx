import { createFileRoute } from "@tanstack/react-router";
import { Check, ExternalLink, RefreshCw } from "@/lib/icons";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/data/auth";
import { useEmailVerification } from "@/data/emailVerification";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, PLAN_TIERS, planName, yearlySavingPercent, type Billing } from "@/data/plans";
import { actions, usePlanStatus } from "@/data/store";
import { formatMoney } from "@/lib/format";
import { showToast } from "@/lib/toast";

export const Route = createFileRoute("/app/planos")({
  head: () => ({ meta: [{ title: "Planos · ContaCarro" }] }),
  component: PlansPage,
});

const panel = "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-6";

function PlansPage() {
  const auth = useAuth();
  const current = usePlanStatus();
  // Assinar exige e-mail confirmado (o Mercado Pago libera o plano pelo e-mail da conta).
  const verification = useEmailVerification(auth.user?.id);
  const canSubscribe = verification.status === "verified";
  const [billing, setBilling] = useState<Billing>("monthly");
  const [refreshing, setRefreshing] = useState(false);

  // Voltou do Mercado Pago com o plano já ativo: conta a compra (uma vez por assinatura).
  useEffect(() => {
    void actions.trackPurchaseIfNew().catch(() => undefined);
  }, [current.plan, current.status]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await actions.reload();
      await actions.trackPurchaseIfNew().catch(() => undefined);
      showToast("Plano atualizado.");
    } catch {
      showToast("Não foi possível atualizar agora.");
    } finally {
      setRefreshing(false);
    }
  };

  const options: { key: Billing; label: string }[] = [
    { key: "monthly", label: "Mensal" },
    { key: "yearly", label: "Anual" },
  ];

  return (
    <>
      <PageHeader title="Planos" description="O plano gratuito é permanente. Os pagos liberam mais recursos." />
      <div className="grid max-w-2xl gap-4">
        <section className={panel} aria-labelledby="current-plan-title">
          <h2 id="current-plan-title" className="text-sm font-bold text-muted">Seu plano</h2>
          <p className="mt-1 text-lg font-bold">{planName(current.plan)}</p>
          {current.status === "past_due" && <p className="mt-1 text-sm text-danger">Há um pagamento pendente na sua assinatura.</p>}
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent-ink disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Já assinei, atualizar
          </button>
        </section>

        <section className={panel} aria-labelledby="benefits-title">
          <h2 id="benefits-title" className="text-sm font-bold text-muted">O que os planos pagos liberam</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {PAID_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" /> <BenefitText text={benefit} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">O plano gratuito continua com gastos, lembretes, relatórios e custo por quilômetro de 1 carro. Quem já tem dados nunca perde o que cadastrou.</p>
        </section>

        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Periodicidade">
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={billing === option.key}
              onClick={() => setBilling(option.key)}
              className={`rounded-2xl px-2 py-3 text-sm font-semibold ring-1 transition ${
                billing === option.key ? "bg-accent/10 text-accent-ink ring-accent" : "ring-line hover:bg-surface-2"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3">
          {PLAN_TIERS.map((tier) => {
            const offer = tier[billing];
            const isCurrent = current.plan === tier.code && current.status !== "canceled";
            const saving = yearlySavingPercent(tier);
            return (
              <section key={tier.code} className={`${panel} flex items-center gap-4`} aria-label={tier.name}>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold">{tier.name}</h2>
                  <p className="mt-0.5 text-sm text-muted">
                    <span className="text-lg font-bold text-ink">{formatMoney(offer.price)}</span>
                    {billing === "monthly" ? " /mês" : " /ano"}
                  </p>
                  {billing === "yearly" && saving > 0 && <p className="mt-0.5 text-xs font-bold text-accent-ink">Economize {saving}% no anual</p>}
                </div>
                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-accent/10 px-3 py-2 text-sm font-bold text-accent-ink">
                    <Check className="h-4 w-4" /> Atual
                  </span>
                ) : !canSubscribe ? (
                  <button
                    type="button"
                    data-gate="email"
                    onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); showToast(verification.status === "checking" ? "Conferindo seu e-mail, um instante." : "Confirme seu e-mail para assinar. Use o aviso no topo da tela."); }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent/60 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Assinar
                  </button>
                ) : (
                  <a
                    href={offer.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white hover:opacity-90"
                  >
                    Assinar <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </section>
            );
          })}
        </div>

        <p className="px-1 text-xs text-muted">
          Ao assinar, use o mesmo e-mail da sua conta{auth.user?.email ? ` (${auth.user.email})` : ""} para o plano ser liberado automaticamente.
          O pagamento é feito no Mercado Pago.
        </p>
      </div>
    </>
  );
}
