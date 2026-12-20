import { useEffect, useState } from "react";
import { acceptMeasurement, denyMeasurement, initFunnel, pauseMeasurement, readConsent, type Consent } from "@/lib/funnel";

/** Aviso de medição opcional das páginas de venda. Sem aceite, o Pixel não é carregado. */
export function MeasurementConsent({ slug, value }: { slug: string; value: number }) {
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setConsent(readConsent());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Com o aviso reaberto a medição fica pausada até a pessoa escolher de novo.
    if (open) {
      pauseMeasurement();
      return;
    }
    return initFunnel(slug, value);
  }, [ready, consent, open, slug, value]);

  if (!ready) return null;
  const showBanner = consent === null || open;

  function choose(next: "granted" | "denied") {
    if (next === "granted") acceptMeasurement();
    else denyMeasurement();
    setConsent(next);
    setOpen(false);
  }

  return (
    <>
      <p className="mt-6 text-center text-xs text-slate-500">
        <button type="button" onClick={() => setOpen(true)} className="underline hover:text-white" data-consent="reabrir">Preferências de medição</button>
      </p>
      {showBanner && (
        <div role="dialog" aria-label="Medição de visitas" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-lg rounded-2xl bg-[#0b1522] p-4 text-sm text-slate-200 shadow-2xl ring-1 ring-white/20 sm:bottom-4">
          <p className="font-bold text-white">Podemos medir sua visita?</p>
          <p className="mt-1 leading-6">Usamos o Meta Pixel para entender o que funciona nos anúncios (páginas vistas, cliques nos botões). Só ligamos se você aceitar. Veja a <a href="/privacidade" className="underline">Política de Privacidade</a>.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" data-consent="aceitar" onClick={() => choose("granted")} className="flex-1 rounded-xl bg-accent px-4 py-2.5 font-bold text-white hover:brightness-110">Aceitar</button>
            <button type="button" data-consent="recusar" onClick={() => choose("denied")} className="flex-1 rounded-xl px-4 py-2.5 font-bold ring-1 ring-white/25 hover:bg-white/10">Recusar</button>
          </div>
        </div>
      )}
    </>
  );
}
