import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  CarFront,
  ChevronDown,
  CircleDollarSign,
  Fuel,
  Gauge,
  Home,
  Menu,
  MoreHorizontal,
  Plus,
  ReceiptText,
  Route as RouteIcon,
  UserRound,
  Wrench,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  actions,
  activeExpensesOf,
  activeRemindersOf,
  activeVehicleOf,
  useStore,
} from "@/data/store";
import type { ExpenseCategory } from "@/data/types";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Meu carro · ContaCarro" }] }),
  component: DashboardPage,
});

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });

const categoryMeta: Record<ExpenseCategory, { label: string; color: string; icon: typeof Fuel }> = {
  fuel: { label: "Combustível", color: "#2563EB", icon: Fuel },
  maintenance: { label: "Manutenção", color: "#FFB020", icon: Wrench },
  documents: { label: "Documentos", color: "#10B981", icon: ReceiptText },
  road: { label: "Uso e estrada", color: "#FF6B4A", icon: RouteIcon },
};

function DashboardPage() {
  const vehicle = useStore(activeVehicleOf);
  const vehicles = useStore((value) => value.vehicles);
  const expenses = useStore(activeExpensesOf);
  const reminders = useStore(activeRemindersOf);
  const distance = useStore((value) => value.monthDistanceKm);
  const consumption = useStore((value) => value.averageConsumption);
  const previousTotal = useStore((value) => value.previousMonthTotal);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const costPerKm = distance ? total / distance : 0;
  const variation = previousTotal ? ((total - previousTotal) / previousTotal) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#edf1f5] pb-28 text-[#0B1B33] lg:pb-8">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1B33]/95 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo onDark className="h-8 w-auto" />
          <div className="flex items-center gap-2">
            <button aria-label="Notificações" className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
              <Bell className="h-5 w-5" />
            </button>
            <button aria-label="Abrir menu" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <button className="hidden rounded-full bg-white/10 px-4 py-2 text-sm font-bold lg:block">Lucas</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:py-8">
        <section className="overflow-hidden rounded-[1.75rem] bg-[#0B1B33] text-white shadow-xl shadow-slate-300/60">
          <div className="relative p-5 sm:p-7">
            <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#2563EB]/25 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Carro selecionado</p>
                <div className="mt-2 flex items-center gap-2">
                  <select
                    aria-label="Selecionar carro"
                    value={vehicle.id}
                    onChange={(event) => actions.selectVehicle(event.target.value)}
                    className="max-w-[14rem] appearance-none bg-transparent pr-6 text-xl font-extrabold text-white outline-none"
                  >
                    {vehicles.map((item) => (
                      <option key={item.id} value={item.id} className="text-[#0B1B33]">
                        {item.nickname}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="-ml-7 h-4 w-4 text-white/70" />
                </div>
                <p className="mt-1 text-sm text-slate-300">{vehicle.model} · {vehicle.year}</p>
              </div>
              <button aria-label="Mais opções do veículo" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>

            <div className="relative my-5 grid min-h-36 place-items-center overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-br from-white/[0.09] to-white/[0.02]">
              <div className="absolute bottom-3 h-8 w-56 rounded-[50%] bg-black/30 blur-xl" />
              <CarFront className="relative h-24 w-24 text-white/90" strokeWidth={1.05} />
            </div>

            <div className="relative flex items-end justify-between gap-4 border-t border-white/10 pt-4">
              <div>
                <p className="text-xs text-slate-400">Quilometragem atual</p>
                <p className="mt-1 text-lg font-extrabold">{vehicle.odometerKm.toLocaleString("pt-BR")} km</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Placa</p>
                <p className="mt-1 font-bold tracking-wider">{vehicle.plate}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-500">Gasto neste mês</p>
              <p className="mt-1 text-3xl font-extrabold tracking-[-0.04em]">{money.format(total)}</p>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${variation > 0 ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"}`}>
              {variation > 0 ? "+" : ""}{variation.toFixed(0)}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">comparado com {money.format(previousTotal)} no mês passado</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <MetricCard icon={Gauge} label="Custo por km" value={money.format(costPerKm)} />
            <MetricCard icon={Fuel} label="Consumo médio" value={`${consumption.toFixed(1)} km/l`} />
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2 border-t border-slate-100 pt-5">
            {(Object.entries(categoryMeta) as [ExpenseCategory, (typeof categoryMeta)[ExpenseCategory]][]).map(([key, item]) => {
              const value = expenses.filter((expense) => expense.category === key).reduce((sum, expense) => sum + expense.amount, 0);
              return (
                <div key={key} className="text-center">
                  <span className="mx-auto block h-2 w-8 rounded-full" style={{ backgroundColor: item.color }} />
                  <p className="mt-2 text-[10px] font-bold text-slate-500 sm:text-xs">{item.label}</p>
                  <p className="mt-1 text-xs font-extrabold sm:text-sm">{money.format(value)}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Adicionar agora</h2>
            <button className="text-sm font-bold text-[#2563EB]">Ver todos</button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <QuickAction icon={Fuel} label="Abastecimento" color="#2563EB" />
            <QuickAction icon={Wrench} label="Manutenção" color="#FFB020" />
            <QuickAction icon={CircleDollarSign} label="Outro gasto" color="#10B981" />
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Próximo cuidado</h2>
              <button className="text-sm font-bold text-[#2563EB]">Lembretes</button>
            </div>
            <div className="grid gap-3">
              {reminders.map((reminder) => (
                <article key={reminder.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${reminder.urgency === "soon" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}>
                    <Wrench className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-extrabold">{reminder.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{reminder.dueLabel}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 -rotate-90 text-slate-400" />
                </article>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Últimos gastos</h2>
              <button className="text-sm font-bold text-[#2563EB]">Histórico</button>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
              {expenses.slice(0, 4).map((expense, index) => {
                const item = categoryMeta[expense.category];
                const Icon = item.icon;
                return (
                  <article key={expense.id} className={`flex items-center gap-3 p-4 ${index ? "border-t border-slate-100" : ""}`}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${item.color}16`, color: item.color }}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold">{expense.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{shortDate.format(new Date(expense.date))} · {item.label}</p>
                    </div>
                    <p className="text-sm font-extrabold">{money.format(expense.amount)}</p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 pb-[max(.65rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_30px_rgba(15,23,42,.08)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-end">
          <NavItem icon={Home} label="Início" active />
          <NavItem icon={ReceiptText} label="Histórico" />
          <button aria-label="Adicionar lançamento" className="mx-auto -mt-7 grid h-14 w-14 place-items-center rounded-full bg-[#2563EB] text-white shadow-lg shadow-blue-300 ring-4 ring-white">
            <Plus className="h-7 w-7" />
          </button>
          <NavItem icon={CarFront} label="Carros" />
          <NavItem icon={UserRound} label="Perfil" />
        </div>
      </nav>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: typeof Gauge; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <Icon className="h-5 w-5 text-[#2563EB]" />
      <p className="mt-3 text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-base font-extrabold">{value}</p>
    </div>
  );
}

function QuickAction({ icon: Icon, label, color }: { icon: typeof Fuel; label: string; color: string }) {
  return (
    <button className="rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200/80 transition active:scale-[.98]">
      <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ backgroundColor: `${color}16`, color }}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="mt-3 block text-xs font-extrabold leading-4 sm:text-sm">{label}</span>
    </button>
  );
}

function NavItem({ icon: Icon, label, active = false }: { icon: typeof Home; label: string; active?: boolean }) {
  return (
    <button className={`grid justify-items-center gap-1 text-[10px] font-bold ${active ? "text-[#2563EB]" : "text-slate-500"}`}>
      <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
      {label}
    </button>
  );
}
