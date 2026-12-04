import { Link } from "@tanstack/react-router";
import { BarChart3, Bell, History, House, Menu, Plus, type LucideIcon } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAddExpense } from "@/components/AddExpense";
import { VehicleSwitcher } from "@/components/VehicleSwitcher";
import { buildDashboard } from "@/data/selectors";
import { useAppState } from "@/data/store";

type NavItem = { to: "/app" | "/app/historico" | "/app/relatorios" | "/app/ajustes"; label: string; icon: LucideIcon; exact?: boolean };

export const NAV: NavItem[] = [
  { to: "/app", label: "Início", icon: House, exact: true },
  { to: "/app/historico", label: "Histórico", icon: History },
  { to: "/app/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/app/ajustes", label: "Mais", icon: Menu },
];

function useAlertCount() {
  const state = useAppState();
  return useMemo(() => buildDashboard(state)?.reminders.filter((reminder) => reminder.status !== "ok").length ?? 0, [state]);
}

function BellLink() {
  const count = useAlertCount();
  return (
    <Link
      to="/app/lembretes"
      aria-label={count ? `Lembretes: ${count} pedem atenção` : "Lembretes"}
      className="relative grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-ink"
    >
      <Bell className="h-[21px] w-[21px]" />
      {count > 0 && (
        <span className="num absolute top-0 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-surface">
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
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface px-4 pt-6 pb-5 lg:flex">
      <Link to="/" className="px-2" aria-label="ContaCarro, página inicial">
        <BrandLogo className="h-10 w-auto" />
      </Link>
      {hasVehicle ? (
        <button type="button" onClick={() => open()} className="mt-8 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white hover:brightness-105">
          <Plus className="h-5 w-5" /> Novo registro
        </button>
      ) : (
        <Link to="/app/veiculos" search={{ novo: true }} className="mt-8 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white hover:brightness-105">
          <Plus className="h-5 w-5" /> Cadastrar carro
        </Link>
      )}
      <nav aria-label="Navegação principal" className="mt-6 grid gap-1">
        {NAV.map((item) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: item.exact }}>
            {({ isActive }) => (
              <span className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? "bg-accent/10 font-bold text-accent-ink" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
                <item.icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                {item.label}
              </span>
            )}
          </Link>
        ))}
      </nav>
      <Link to="/app/lembretes" className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-ink">
        <Bell className="h-5 w-5" /> Lembretes
      </Link>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-18 items-center gap-2 px-4">
        <Link to="/" aria-label="ContaCarro, página inicial" className="-ml-1 shrink-0">
          <BrandLogo markOnly className="h-12 w-12" />
        </Link>
        <div className="min-w-0 flex-1">
          <VehicleSwitcher />
        </div>
        <BellLink />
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
        <span className={`grid justify-items-center gap-0.5 py-1 text-[11px] font-medium ${isActive ? "font-bold text-accent-ink" : "text-muted"}`}>
          <nav.icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.5 : 2} />
          {nav.label}
        </span>
      )}
    </Link>
  );
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-2 pt-1.5 pb-[max(.45rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        {item(first)}
        {item(second)}
        {state.vehicles.length ? (
          <button type="button" onClick={() => open()} aria-label="Novo registro" className="mx-auto -mt-5 grid h-13 w-13 place-items-center rounded-full bg-accent text-white ring-4 ring-surface active:scale-95">
            <Plus className="h-7 w-7" />
          </button>
        ) : (
          <Link to="/app/veiculos" search={{ novo: true }} aria-label="Cadastrar carro" className="mx-auto -mt-5 grid h-13 w-13 place-items-center rounded-full bg-accent text-white ring-4 ring-surface active:scale-95">
            <Plus className="h-7 w-7" />
          </Link>
        )}
        {item(third)}
        {item(fourth)}
      </div>
    </nav>
  );
}

export function PageHeader({ title, description, hideTitleOnMobile = false, children }: { title: string; description?: string; hideTitleOnMobile?: boolean; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3 pb-4">
      <div className={`min-w-0 ${hideTitleOnMobile ? "hidden lg:block" : ""}`}>
        <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] lg:text-2xl">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {children}
      <div className="hidden items-center gap-2 lg:flex">
        <VehicleSwitcher />
        <BellLink />
      </div>
    </div>
  );
}
