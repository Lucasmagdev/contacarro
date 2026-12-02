import { Link } from "@tanstack/react-router";
import { Bell, CalendarClock, House, Plus, ReceiptText, Settings, type LucideIcon } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAddExpense } from "@/components/AddExpense";
import { VehicleSwitcher } from "@/components/VehicleSwitcher";
import { buildDashboard } from "@/data/selectors";
import { useAppState } from "@/data/store";

type NavItem = { to: "/app" | "/app/historico" | "/app/lembretes" | "/app/ajustes"; label: string; icon: LucideIcon; exact?: boolean };

export const NAV: NavItem[] = [
  { to: "/app", label: "Início", icon: House, exact: true },
  { to: "/app/historico", label: "Histórico", icon: ReceiptText },
  { to: "/app/lembretes", label: "Lembretes", icon: CalendarClock },
  { to: "/app/ajustes", label: "Ajustes", icon: Settings },
];

/** Overdue + due-soon reminders of the active car, for the bell badge. */
function useAlertCount() {
  const state = useAppState();
  return useMemo(() => buildDashboard(state)?.reminders.filter((r) => r.status !== "ok").length ?? 0, [state]);
}

function BellLink({ tone }: { tone: "light" | "dark" }) {
  const count = useAlertCount();
  return (
    <Link
      to="/app/lembretes"
      aria-label={count ? `Lembretes: ${count} pedem atenção` : "Lembretes"}
      className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full ${tone === "dark" ? "bg-white/10 text-white hover:bg-white/15" : "bg-surface text-ink ring-1 ring-line hover:bg-surface-2"}`}
    >
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className={`num absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-fines px-1 text-[11px] font-bold text-night ring-2 ${tone === "dark" ? "ring-night" : "ring-bg"}`}>
          {count}
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const { open } = useAddExpense();
  const state = useAppState();
  const hasVehicle = state.vehicles.length > 0;
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-night px-4 pt-6 pb-5 text-white lg:flex">
      <Link to="/" className="px-2" aria-label="ContaCarro, página inicial">
        <BrandLogo onDark className="h-8 w-auto" />
      </Link>
      {hasVehicle ? (
        <button
          type="button"
          onClick={() => open()}
          className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-[15px] font-bold text-white transition hover:brightness-110"
        >
          <Plus className="h-5 w-5" /> Novo gasto
        </button>
      ) : (
        <Link
          to="/app/veiculos"
          search={{ novo: true }}
          className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-[15px] font-bold text-white transition hover:brightness-110"
        >
          <Plus className="h-5 w-5" /> Cadastrar carro
        </Link>
      )}
      <nav aria-label="Navegação principal" className="mt-6 grid gap-1">
        {NAV.map((item) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: item.exact }}>
            {({ isActive }) => (
              <span
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition ${
                  isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                {item.label}
              </span>
            )}
          </Link>
        ))}
      </nav>
      {state.isSample && (
        <Link to="/app/ajustes" className="mt-auto rounded-xl bg-white/5 p-3 text-sm text-slate-300 ring-1 ring-white/10 hover:bg-white/10">
          <span className="block font-bold text-white">Dados de exemplo</span>
          Os números do painel são fictícios. Limpe quando quiser começar.
        </Link>
      )}
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 bg-night pt-[env(safe-area-inset-top)] text-white lg:hidden">
      <div className="flex h-16 items-center gap-2 px-4">
        <Link to="/" aria-label="ContaCarro, página inicial" className="shrink-0">
          <BrandLogo onDark markOnly className="h-9 w-9" />
        </Link>
        <div className="min-w-0 flex-1">
          <VehicleSwitcher tone="dark" />
        </div>
        <BellLink tone="dark" />
      </div>
    </header>
  );
}

export function BottomNav() {
  const { open } = useAddExpense();
  const state = useAppState();
  const [first, second, third, fourth] = NAV;
  const item = (nav: NavItem) => (
    <Link key={nav.to} to={nav.to} activeOptions={{ exact: nav.exact }} className="grid">
      {({ isActive }) => (
        <span className={`grid justify-items-center gap-1 py-1 text-xs font-semibold ${isActive ? "text-accent-ink" : "text-muted"}`}>
          <nav.icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} />
          {nav.label}
        </span>
      )}
    </Link>
  );
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-2 pt-1.5 pb-[max(.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        {item(first)}
        {item(second)}
        {state.vehicles.length ? (
          <button
            type="button"
            onClick={() => open()}
            aria-label="Novo gasto"
            className="mx-auto -mt-6 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-lg ring-4 ring-surface transition active:scale-95"
          >
            <Plus className="h-7 w-7" />
          </button>
        ) : (
          <Link
            to="/app/veiculos"
            search={{ novo: true }}
            aria-label="Cadastrar carro"
            className="mx-auto -mt-6 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-lg ring-4 ring-surface transition active:scale-95"
          >
            <Plus className="h-7 w-7" />
          </Link>
        )}
        {item(third)}
        {item(fourth)}
      </div>
    </nav>
  );
}

/** Page title row. On desktop it also carries the car picker and the bell ("Novo gasto" lives in the sidebar). */
export function PageHeader({ title, description, hideTitleOnMobile = false, children }: { title: string; description?: string; hideTitleOnMobile?: boolean; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-5">
      <div className={`min-w-0 ${hideTitleOnMobile ? "hidden lg:block" : ""}`}>
        <h1 className="text-2xl font-extrabold tracking-[-0.02em] lg:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
      <div className="hidden items-center gap-2 lg:flex">
        <div className="rounded-2xl bg-surface px-1 ring-1 ring-line">
          <VehicleSwitcher />
        </div>
        <BellLink tone="light" />
      </div>
    </div>
  );
}
