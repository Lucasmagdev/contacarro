import { addDays, addMonths, daysBetween, startOfMonth, toISODate, today } from "@/lib/dates";
import type { AppState, Expense, Reminder, Vehicle } from "./types";

/**
 * Example data: two cars and six months of entries, generated relative to today
 * so the dashboard always looks alive. Deterministic (seeded) so server and client match.
 */

function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const money = (n: number) => Math.round(n * 100) / 100;

type CarProfile = {
  vehicle: Vehicle;
  kmPerDay: number;
  kmPerLiter: number;
  fillEveryDays: [number, number];
  stations: string[];
  seed: number;
};

const PROFILES: CarProfile[] = [
  {
    vehicle: {
      id: "vehicle-tcross",
      nickname: "Meu T-Cross",
      make: "Volkswagen",
      model: "T-Cross Comfortline",
      year: 2022,
      plate: "BRA2E19",
      odometerKm: 42860,
      manualOdometerKm: 42860,
      fuelType: "Flex",
    },
    kmPerDay: 33,
    kmPerLiter: 10.8,
    fillEveryDays: [8, 11],
    stations: ["Posto Avenida", "Shell Centro", "Ipiranga Marginal", "Posto Avenida"],
    seed: 7,
  },
  {
    vehicle: {
      id: "vehicle-hb20",
      nickname: "HB20 da família",
      make: "Hyundai",
      model: "HB20 Vision",
      year: 2020,
      plate: "CAR4R20",
      odometerKm: 61420,
      manualOdometerKm: 61420,
      fuelType: "Flex",
    },
    kmPerDay: 21,
    kmPerLiter: 12.6,
    fillEveryDays: [11, 14],
    stations: ["Posto do Bairro", "BR Mania Jardins", "Posto do Bairro"],
    seed: 21,
  },
];

export function buildSampleState(reference: Date = today()): AppState {
  const start = addMonths(startOfMonth(reference), -6);
  const expenses: Expense[] = [];
  const reminders: Reminder[] = [];
  let n = 0;
  const todayKey = toISODate(reference);
  const push = (e: Omit<Expense, "id">) => {
    if (e.date > todayKey || e.date < toISODate(start)) return;
    expenses.push({ ...e, id: `sample-${++n}`, createdAt: `${e.date}T00:00:00+00:00` });
  };
  const dateAt = (d: Date) => toISODate(d);
  const daysAgo = (days: number) => addDays(reference, -days);

  for (const p of PROFILES) {
    const rnd = seeded(p.seed);
    const v = p.vehicle;
    const odoAt = (d: Date) => Math.round(v.odometerKm - p.kmPerDay * daysBetween(d, reference));

    // Fuel: walk back from today, one full tank every 8–14 days.
    let d = reference;
    const fills: Date[] = [];
    while (d >= start) {
      fills.push(d);
      d = addDays(d, -Math.round(p.fillEveryDays[0] + rnd() * (p.fillEveryDays[1] - p.fillEveryDays[0])));
    }
    fills.reverse().forEach((fillDate, i) => {
      const odo = odoAt(fillDate);
      const prevOdo = i ? odoAt(fills[i - 1]) : odo - p.kmPerDay * p.fillEveryDays[0];
      const liters = Math.round(((odo - prevOdo) / (p.kmPerLiter * (0.94 + rnd() * 0.12))) * 100) / 100;
      const price = 6.09 + rnd() * 0.3;
      push({
        vehicleId: v.id,
        category: "fuel",
        kind: "Abastecimento",
        title: p.stations[i % p.stations.length],
        date: dateAt(fillDate),
        amount: money(liters * price),
        odometerKm: odo,
        liters,
      });
    });

    // Monthly bills.
    for (let m = 0; m <= 6; m++) {
      const month = addMonths(start, m);
      const day = (dd: number) => new Date(month.getFullYear(), month.getMonth(), dd);
      if (v.id === "vehicle-tcross") {
        push({ vehicleId: v.id, category: "documents", kind: "Seguro", title: "Porto Seguro · parcela", date: dateAt(day(18)), amount: 189.9 });
        push({ vehicleId: v.id, category: "fines", kind: "Pedágio", title: "Sem Parar", date: dateAt(day(28)), amount: money(38 + rnd() * 34) });
        push({ vehicleId: v.id, category: "fines", kind: "Estacionamento", title: "Estacionamento Shopping", date: dateAt(day(6 + Math.round(rnd() * 6))), amount: money(14 + rnd() * 14) });
        push({ vehicleId: v.id, category: "fines", kind: "Estacionamento", title: "Zona Azul", date: dateAt(day(15 + Math.round(rnd() * 8))), amount: 9.5 });
        push({ vehicleId: v.id, category: "maintenance", kind: "Lavagem", title: "Lava-rápido Brilho", date: dateAt(day(10)), amount: 55 });
      } else {
        push({ vehicleId: v.id, category: "documents", kind: "Seguro", title: "Azul Seguros · parcela", date: dateAt(day(5)), amount: 142.5 });
        if (m % 2 === 0) push({ vehicleId: v.id, category: "maintenance", kind: "Lavagem", title: "Lava-rápido da esquina", date: dateAt(day(20)), amount: 45 });
        push({ vehicleId: v.id, category: "fines", kind: "Estacionamento", title: "Zona Azul", date: dateAt(day(12 + Math.round(rnd() * 10))), amount: 9.5 });
      }
    }

    // One-off events.
    if (v.id === "vehicle-tcross") {
      push({ vehicleId: v.id, category: "maintenance", kind: "Troca de óleo", title: "Troca de óleo e filtro", date: dateAt(daysAgo(7)), amount: 498 });
      push({ vehicleId: v.id, category: "maintenance", kind: "Alinhamento", title: "Alinhamento e balanceamento", date: dateAt(daysAgo(96)), amount: 180 });
      push({ vehicleId: v.id, category: "fines", kind: "Multa", title: "Multa por velocidade · Av. Brasil", date: dateAt(daysAgo(47)), amount: 130.16 });
      push({ vehicleId: v.id, category: "documents", kind: "Licenciamento", title: "Licenciamento 2026", date: dateAt(daysAgo(112)), amount: 160.22 });
    } else {
      push({ vehicleId: v.id, category: "maintenance", kind: "Freios", title: "Pastilhas de freio", date: dateAt(daysAgo(58)), amount: 320 });
      push({ vehicleId: v.id, category: "maintenance", kind: "Revisão", title: "Revisão dos 60.000 km", date: dateAt(daysAgo(150)), amount: 690 });
      push({ vehicleId: v.id, category: "documents", kind: "Licenciamento", title: "Licenciamento 2026", date: dateAt(daysAgo(121)), amount: 160.22 });
    }
  }

  const nextJan20 = new Date(reference.getFullYear() + (reference.getMonth() === 0 && reference.getDate() < 20 ? 0 : 1), 0, 20);
  reminders.push(
    { id: "r-1", vehicleId: "vehicle-tcross", kind: "service", title: "Revisão dos 45.000 km", due: { type: "km", targetKm: 45000, intervalKm: 10000 } },
    { id: "r-2", vehicleId: "vehicle-tcross", kind: "tires", title: "Rodízio dos pneus", due: { type: "km", targetKm: 43500, intervalKm: 10000 } },
    { id: "r-3", vehicleId: "vehicle-tcross", kind: "tires", title: "Calibrar os pneus", due: { type: "date", date: dateAt(daysAgo(3)), intervalDays: 15 } },
    { id: "r-4", vehicleId: "vehicle-tcross", kind: "insurance", title: "Renovar o seguro", due: { type: "date", date: dateAt(addDays(reference, 74)), intervalDays: 365 } },
    { id: "r-5", vehicleId: "vehicle-tcross", kind: "tax", title: `IPVA ${nextJan20.getFullYear()}`, due: { type: "date", date: dateAt(nextJan20), intervalDays: 365 } },
    { id: "r-6", vehicleId: "vehicle-hb20", kind: "service", title: "Revisão dos 70.000 km", due: { type: "km", targetKm: 70000, intervalKm: 10000 } },
    { id: "r-7", vehicleId: "vehicle-hb20", kind: "insurance", title: "Renovar o seguro", due: { type: "date", date: dateAt(addDays(reference, 160)), intervalDays: 365 } },
    { id: "r-8", vehicleId: "vehicle-hb20", kind: "tax", title: `IPVA ${nextJan20.getFullYear()}`, due: { type: "date", date: dateAt(nextJan20), intervalDays: 365 } },
  );

  expenses.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return {
    version: 2,
    isSample: true,
    activeVehicleId: PROFILES[0].vehicle.id,
    vehicles: PROFILES.map(({ vehicle }) => ({
      ...vehicle,
      odometerKm: expenses.reduce((max, expense) =>
        expense.vehicleId === vehicle.id ? Math.max(max, expense.odometerKm ?? 0) : max, vehicle.manualOdometerKm),
    })),
    expenses,
    reminders,
  };
}

/** What remains after "Limpar dados de exemplo": a clean account ready for the first car. */
export function buildEmptyState(): AppState {
  return {
    version: 2,
    isSample: false,
    activeVehicleId: "",
    vehicles: [],
    expenses: [],
    reminders: [],
  };
}
