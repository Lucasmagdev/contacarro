import { Info } from "lucide-react";
import { useState } from "react";
import { actions } from "@/data/store";
import { showToast } from "@/lib/toast";

/** Clear-example-data control with an in-page confirmation step (no browser dialogs). */
export function ClearSampleButton({ className = "" }: { className?: string }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={`rounded-xl px-3.5 py-2 text-sm font-bold ring-1 ring-line hover:bg-surface-2 ${className}`}>
        Limpar dados de exemplo
      </button>
    );
  }
  return (
    <span className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => {
          actions.clearSampleData();
          showToast("Exemplos apagados. O painel está pronto para os seus gastos.");
        }}
        className="rounded-xl bg-danger px-3.5 py-2 text-sm font-bold text-white hover:brightness-110"
      >
        Apagar exemplos
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="rounded-xl px-3.5 py-2 text-sm font-bold text-muted hover:bg-surface-2">
        Cancelar
      </button>
    </span>
  );
}

export function SampleBanner() {
  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink sm:mt-0" />
        <p className="min-w-0 text-sm text-muted">
          <span className="font-bold text-ink">Você está vendo dados de exemplo.</span> Dois carros e seis meses de gastos fictícios.
        </p>
      </div>
      <ClearSampleButton className="self-start sm:self-auto" />
    </div>
  );
}
