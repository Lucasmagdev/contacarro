import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const empty = { version: 2, isSample: false, vehicles: [], expenses: [], reminders: [], activeVehicleId: "" };
const vehicle = {
  id: "vehicle", nickname: "Carro", make: "Marca", model: "Modelo", model_year: 2020,
  plate: "", odometer_km: 800, manual_odometer_km: 500, fuel_type: "Flex",
};
const expense = {
  id: "first", vehicle_id: vehicle.id, category: "fuel", kind: "Abastecimento",
  title: "Posto", occurred_on: "2026-02-01", created_at: "2026-02-01T10:00:00Z",
  amount: 100, odometer_km: 800, liters: 10, fuel_type: null, full_tank: null, voided_at: null,
};
const ok = (data) => ({ data, error: null });

function fixture() {
  let row = { ...vehicle };
  let records = [{ ...expense }];
  let deferred;
  const client = {
    from(table) {
      let projection;
      const filters = {};
      const builder = {
        select(value) { projection = value; return this; },
        eq(key, value) { filters[key] = value; return this; },
        is() { return this; },
        order() { return this; },
        limit() { return this; },
        maybeSingle() {
          const result = {
            tenant_members: { tenant_id: `tenant-${filters.user_id}` },
            tenants: { plan: "free", subscription_status: "active" },
            user_preferences: { active_vehicle_id: vehicle.id },
          };
          return Promise.resolve(ok(result[table]));
        },
        single() {
          assert.match(projection, /vehicle:vehicles!expense_records_vehicle_fk/);
          const current = records.find((item) => item.id === filters.id);
          return Promise.resolve(ok({ ...current, vehicle: { ...row } }));
        },
        then(resolve, reject) {
          const snapshot = ok(table === "vehicles" ? [{ ...row }]
            : table === "expense_records" ? records.map((item) => ({ ...item })) : []);
          if (table === "vehicles" && deferred) {
            const gate = deferred;
            deferred = undefined;
            gate.started();
            return gate.promise.then(() => resolve(snapshot), reject);
          }
          return Promise.resolve(snapshot).then(resolve, reject);
        },
      };
      return builder;
    },
    rpc(name, input) {
      assert.ok(name === "update_expense" || name === "add_expense");
      const id = input.p_expense_id ?? "second";
      const updated = { ...expense, id, title: input.p_title, odometer_km: input.p_odometer_km };
      records = [updated, ...records.filter((item) => item.id !== id)];
      row = { ...row, odometer_km: Math.max(row.manual_odometer_km, ...records.map((item) => item.odometer_km)) };
      return { single: async () => ok(updated) };
    },
  };
  const source = readFileSync(new URL("../src/data/store.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const modules = {
    react: { useSyncExternalStore: (_, snapshot) => snapshot() },
    "./mock": { buildEmptyState: () => empty },
    "./supabase": { supabase: client },
  };
  const store = {};
  new Function("exports", "require", outputText)(store, (name) => modules[name]);
  return {
    ...store,
    pauseReload() {
      let started;
      let release;
      let reject;
      const loading = new Promise((resolve) => { started = resolve; });
      const promise = new Promise((resolve, fail) => { release = resolve; reject = fail; });
      deferred = { started, promise };
      return { loading, release, reject };
    },
  };
}

const input = { category: "fuel", kind: "Abastecimento", title: "Corrigido", date: "2026-02-01", amount: 100, liters: 10, odometerKm: 900 };
for (const mode of ["update", "add"]) {
  const store = fixture();
  await store.actions.connect("a");
  const old = store.pauseReload();
  const pending = store.actions.reload();
  await old.loading;
  if (mode === "update") await store.actions.updateExpense("first", input);
  else await store.actions.addExpense(input);
  old.release();
  await pending;
  const snapshot = store.useAppState();
  assert.equal(snapshot.vehicles[0].odometerKm, 900);
  assert.equal(snapshot.expenses.find((item) => item.id === (mode === "update" ? "first" : "second"))?.title, "Corrigido");
  assert.equal(store.useStoreStatus().phase, "ready");
}

const store = fixture();
await store.actions.connect("a");
const stale = store.pauseReload();
const pending = store.actions.reload();
await stale.loading;
store.actions.disconnect();
await store.actions.connect("b");
const newSnapshot = store.useAppState();
stale.reject(new Error("Falha da sessão anterior"));
await pending;
assert.equal(store.useAppState(), newSnapshot);
assert.equal(store.useStoreStatus().phase, "ready");
console.log("Store: reload antigo descartado após edição, inclusão e troca de sessão.");
