import { parseISODate } from "./dates";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlWhole = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const int = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });
const full = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const monthShort = new Intl.DateTimeFormat("pt-BR", { month: "short" });

export const formatMoney = (value: number) => brl.format(value);
export const formatMoneyWhole = (value: number) => brlWhole.format(value);

/** Splits "R$ 1.018,10" into "R$ 1.018" and ",10" so the cents can be set smaller. */
export function splitMoney(value: number): [string, string] {
  const text = brl.format(value);
  const i = text.lastIndexOf(",");
  return i === -1 ? [text, ""] : [text.slice(0, i), text.slice(i)];
}

export const formatKm = (value: number) => `${int.format(value)} km`;
export const formatKmPerLiter = (value: number) => `${dec1.format(value)} km/l`;
export const formatInt = (value: number) => int.format(value);
export const formatDayMonth = (iso: string) => dayMonth.format(parseISODate(iso));
export const formatDate = (iso: string) => full.format(parseISODate(iso));
export const formatMonthName = (date: Date) => {
  const text = monthName.format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
export const formatMonthShort = (date: Date) => monthShort.format(date).replace(".", "");

export function formatPercent(value: number) {
  const rounded = Math.round(value);
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

/** Accepts "287,40", "287.40" or "1.287,40" and returns a number, or NaN. */
export function parseDecimal(input: string): number {
  const clean = input.trim().replace(/[R$\s]/g, "");
  if (!clean) return Number.NaN;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  return Number(normalized);
}
