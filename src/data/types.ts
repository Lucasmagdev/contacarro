/** The four expense groups. Each one owns a segment color of the logo ring. */
export type ExpenseCategory = "fuel" | "maintenance" | "documents" | "fines";

export type Vehicle = {
  id: string;
  nickname: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  /** Odometer typed when the car was registered; the latest fuel entry wins when it is higher. */
  odometerKm: number;
  fuelType: string;
};

export type Expense = {
  id: string;
  vehicleId: string;
  category: ExpenseCategory;
  /** Subtype shown to the person, e.g. "Pedágio", "Multa", "Troca de óleo". */
  kind: string;
  /** Place or short description, e.g. "Posto Avenida". */
  title: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Persisted UTC creation timestamp. */
  createdAt?: string;
  amount: number;
  /** Fuel entries only: odometer at the pump and liters (full tank). */
  odometerKm?: number;
  liters?: number;
  fuelType?: string;
  fullTank?: boolean;
};

export type ReminderKind = "service" | "insurance" | "tax" | "tires" | "license";

export type ReminderDue =
  | { type: "km"; targetKm: number; intervalKm: number }
  | { type: "date"; date: string; intervalDays: number };

export type Reminder = {
  id: string;
  vehicleId: string;
  kind: ReminderKind;
  title: string;
  due: ReminderDue;
};

export type AppState = {
  version: 2;
  /** True while the account still holds the generated example data. */
  isSample: boolean;
  activeVehicleId: string;
  vehicles: Vehicle[];
  expenses: Expense[];
  reminders: Reminder[];
};
