import { Link, createFileRoute } from "@tanstack/react-router";
import { Car, CarFront, ChevronRight, CreditCard, LogOut, MapPin, Moon, Sun, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { authActions, useAuth } from "@/data/auth";
import { planName } from "@/data/plans";
import { useAppState, usePlanStatus } from "@/data/store";
import { showToast } from "@/lib/toast";

export const Route = createFileRoute("/app/ajustes")({
  head: () => ({ meta: [{ title: "Ajustes · ContaCarro" }] }),
  component: SettingsPage,
});

type Theme = "light" | "dark";
const THEME_KEY = "contacarro:theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage blocked: the choice lasts for this visit
  }
}

const panel = "bg-surface p-4 sm:p-5 border-y border-line sm:border sm:rounded-xl";

function SettingsPage() {
  const state = useAppState();
  const auth = useAuth();
  const plan = usePlanStatus();
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "dark" : "light");
  }, []);

  const options: { key: Theme; label: string; icon: typeof Sun }[] = [
    { key: "light", label: "Claro", icon: Sun },
    { key: "dark", label: "Escuro", icon: Moon },
  ];

  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="grid max-w-2xl gap-4">
        <section className={`${panel} flex items-center gap-4`} aria-labelledby="account-title">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-ink">
            <UserRound className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="account-title" className="text-base font-bold">Minha conta</h2>
            <p className="mt-0.5 truncate text-sm text-muted">{auth.user?.email}</p>
            <p className="mt-1 text-xs font-bold text-accent-ink">{planName(plan.plan)}</p>
          </div>
          <button type="button" onClick={() => void authActions.signOut().catch(() => showToast("Não foi possível sair da conta."))} className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-danger" aria-label="Sair da conta">
            <LogOut className="h-5 w-5" />
          </button>
        </section>

        <Link to="/app/planos" className={`${panel} flex items-center gap-4 transition hover:bg-surface-2`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-ink">
            <CreditCard className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">Planos</span>
            <span className="mt-0.5 block text-sm text-muted">Veja e assine um plano</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
        </Link>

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

        <Link to="/app/avarias" className={`${panel} flex items-center gap-4 transition hover:bg-surface-2`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/14 text-accent">
            <Car className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">Avarias</span>
            <span className="mt-0.5 block text-sm text-muted">Marque riscos e amassados no carro em 3D</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
        </Link>

        <Link to="/app/postos" className={`${panel} flex items-center gap-4 transition hover:bg-surface-2`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-fuel/14 text-fuel-fg">
            <MapPin className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">Postos próximos</span>
            <span className="mt-0.5 block text-sm text-muted">Encontre postos em um raio de 7 km</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
        </Link>

        <section className={panel} aria-labelledby="theme-title">
          <h2 id="theme-title" className="text-lg font-bold">
            Aparência
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="theme-title">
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
