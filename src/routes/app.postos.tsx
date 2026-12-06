import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Fuel, LocateFixed, MapPin, RefreshCw } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { findNearbyFuelStations, type FuelStation } from "@/data/stations";
import { getCurrentCoordinates } from "@/platform/location";

export const Route = createFileRoute("/app/postos")({
  head: () => ({ meta: [{ title: "Postos próximos · ContaCarro" }] }),
  component: NearbyStationsPage,
});

type Status = "idle" | "loading" | "ready" | "error";

function formatDistance(distanceKm: number) {
  return distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1).replace(".", ",")} km`;
}

function NearbyStationsPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [stations, setStations] = useState<FuelStation[]>([]);
  const [error, setError] = useState("");

  async function search() {
    setStatus("loading");
    setError("");
    try {
      const coordinates = await getCurrentCoordinates();
      const nearby = await findNearbyFuelStations(coordinates);
      setStations(nearby);
      setStatus("ready");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível encontrar sua localização.");
      setStatus("error");
    }
  }

  return (
    <>
      <PageHeader title="Postos próximos" description="Opções em até 7 km da sua localização" />
      <div className="mx-auto max-w-2xl">
        {status === "idle" && (
          <section className="border-y border-line bg-surface px-5 py-8 text-center sm:rounded-xl sm:border">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-fuel/14 text-fuel-fg">
              <Fuel className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-bold">Encontre onde abastecer</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Usamos sua localização aproximada somente durante a busca. Preços não são exibidos sem uma fonte confiável.
            </p>
            <button type="button" onClick={() => void search()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white">
              <LocateFixed className="h-5 w-5" /> Usar minha localização
            </button>
          </section>
        )}

        {status === "loading" && (
          <div className="grid min-h-56 place-items-center text-center" role="status">
            <div>
              <RefreshCw className="mx-auto h-7 w-7 animate-spin text-accent" />
              <p className="mt-3 text-sm font-semibold">Buscando postos próximos…</p>
            </div>
          </div>
        )}

        {status === "error" && (
          <section className="border-y border-line bg-surface px-5 py-7 text-center sm:rounded-xl sm:border">
            <MapPin className="mx-auto h-7 w-7 text-danger" />
            <h2 className="mt-3 font-bold">Não conseguimos fazer a busca</h2>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <button type="button" onClick={() => void search()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-bold">
              <RefreshCw className="h-4 w-4" /> Tentar novamente
            </button>
          </section>
        )}

        {status === "ready" && (
          <section aria-labelledby="stations-title">
            <div className="flex items-end justify-between px-4 pb-3 sm:px-0">
              <div>
                <h2 id="stations-title" className="font-bold">{stations.length ? `${stations.length} postos encontrados` : "Nenhum posto encontrado"}</h2>
                <p className="mt-0.5 text-xs text-muted">Confirme preços e funcionamento antes de sair.</p>
              </div>
              <button type="button" onClick={() => void search()} aria-label="Atualizar busca" className="grid h-10 w-10 place-items-center text-accent-ink">
                <RefreshCw className="h-5 w-5" />
              </button>
            </div>
            <div className="divide-y divide-line border-y border-line bg-surface sm:rounded-xl sm:border">
              {stations.map((station) => (
                <a
                  key={station.id}
                  href={`https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-20 items-center gap-3 px-4 py-3 transition hover:bg-surface-2"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fuel/14 text-fuel-fg"><Fuel className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{station.name}</span>
                    <span className="mt-1 block truncate text-xs text-muted">{station.address || "Endereço não informado"}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-bold text-accent-ink">{formatDistance(station.distanceKm)}</span>
                    <ExternalLink className="ml-auto mt-1 h-3.5 w-3.5 text-muted" />
                  </span>
                </a>
              ))}
            </div>
            <p className="px-4 py-4 text-center text-[11px] text-muted sm:px-0">Dados de localização © OpenStreetMap contributors</p>
          </section>
        )}
      </div>
    </>
  );
}
