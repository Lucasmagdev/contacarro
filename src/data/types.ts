export type ExpenseCategory = "fuel" | "maintenance" | "documents" | "road";

export type Vehicle = {
  id: string;
  nickname: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  odometerKm: number;
  fuelType: string;
};

export type Expense = {
  id: string;
  vehicleId: string;
  category: ExpenseCategory;
  title: string;
  date: string;
  amount: number;
};

export type Reminder = {
  id: string;
  vehicleId: string;
  title: string;
  dueLabel: string;
  urgency: "soon" | "normal";
};

export type AppState = {
  activeVehicleId: string;
  vehicles: Vehicle[];
  expenses: Expense[];
  reminders: Reminder[];
  monthDistanceKm: number;
  averageConsumption: number;
  previousMonthTotal: number;
};
