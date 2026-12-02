import { Link, createFileRoute } from "@tanstack/react-router";
import { CarFront, ChevronRight, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { ClearSampleButton } from "@/components/SampleData";
import { actions, useAppState } from "@/data/store";
import { showToast } from "@/lib/toast";

export const Route = createFileRoute("/app/ajustes")({
  head: () => ({ meta: [{ title: "Ajustes · ContaCarro" }] }),
  component: SettingsPage,
});

type Theme = "system" | "light" | "dark";
const THEME_KEY = "contacarro:theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage blocked: the choice lasts for this visit
  }
}

const panel = "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-6";

function SettingsPage() {
  const state = useAppState();
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "light" || current === "dark" ? current : "system");
  }, []);

  const options: { key: Theme; label: string; icon: typeof Sun }[] = [
    { key: "system", label: "Igual ao aparelho", icon: Monitor },
    { key: "light", label: "Claro", icon: Sun },
    { key: "dark", label: "Escuro", icon: Moon },
  ];

  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="grid max-w-2xl gap-4">
        <Link to="/app/veiculos" className={`${panel} flex items-center gap-4 transition hover:bg-surface-2`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-ink">
            <CarFront className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">Meus carros</span>
            <span className="mt-0.5 block text-sm text-muted">
              {state.vehicles.length ? `${state.vehicles.length} ${state.vehicles.length === 1 ? "carro cadastrado" : "carros cadastrados"}` : "Cadastre seu primeiro carro"}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
        </Link>

        <section className={panel} aria-labelledby="data-title">
          <h2 id="data-title" className="text-lg font-bold">
            Dados
          </h2>
          {state.isSample ? (
            <>
              <p className="mt-1 text-[15px] text-muted">
                O app está com dados de exemplo: dois carros e seis meses de gastos fictícios. Apague para começar com os seus.
              </p>
              <ClearSampleButton className="mt-4" />
            </>
          ) : (
            <>
              <p className="mt-1 text-[15px] text-muted">Seus gastos ficam salvos neste aparelho. Quer ver o app cheio de novo?</p>
              <button
                type="button"
                onClick={() => {
                  actions.restoreSampleData();
                  showToast("Dados de exemplo restaurados");
                }}
                className="mt-4 rounded-xl px-3.5 py-2 text-sm font-bold ring-1 ring-line hover:bg-surface-2"
              >
                Carregar dados de exemplo
              </button>
            </>
          )}
        </section>

        <section className={panel} aria-labelledby="theme-title">
          <h2 id="theme-title" className="text-lg font-bold">
            Aparência
          </h2>
          <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="theme-title">
            {options.map((o) => (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={theme === o.key}
                onClick={() => {
                  setTheme(o.key);
                  applyTheme(o.key);
                }}
                className={`grid justify-items-center gap-2 rounded-2xl px-2 py-4 text-sm font-semibold ring-1 transition ${
                  theme === o.key ? "bg-accent/10 text-accent-ink ring-accent" : "ring-line hover:bg-surface-2"
                }`}
              >
                <o.icon className="h-5 w-5" />
                {o.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
