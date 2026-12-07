import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !publishableKey || !serviceRoleKey) {
  throw new Error("Informe SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY e SUPABASE_SERVICE_ROLE_KEY.");
}

const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const password = `Test-${crypto.randomUUID()}-9a!`;
const users = [];
const tenants = [];

async function createTestClient(label) {
  const email = `rls-${label}-${suffix}@example.com`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (createError) throw createError;
  users.push(created.user.id);

  const client = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  const { data: tenantId, error: tenantError } = await client.rpc("create_tenant", { p_name: `Teste ${label}` });
  if (tenantError) throw tenantError;
  tenants.push(tenantId);
  return { client, tenantId, email };
}

try {
  const accountA = await createTestClient("a");
  const accountB = await createTestClient("b");

  const a = accountA.client;
  const b = accountB.client;
  const tenant = { p_tenant_id: accountA.tenantId };
  const vehicleInput = {
    ...tenant, p_nickname: "Carro A", p_make: "Teste", p_model: "RLS",
    p_model_year: 2026, p_plate: "", p_manual_odometer_km: 500, p_fuel_type: "Flex",
  };
  async function checked(request) {
    const { data, error } = await request;
    if (error) throw error;
    return data;
  }
  async function denied(request, code = "42501") {
    const { error } = await request;
    assert.equal(error?.code, code);
  }
  const createVehicle = () => checked(a.rpc("create_vehicle", vehicleInput).single());
  const vehicle = await createVehicle();
  const vehicleEdit = { ...vehicleInput, p_vehicle_id: vehicle.id };
  const expenseInput = (date, km) => ({
    ...tenant, p_kind: "Abastecimento", p_title: "Posto", p_date: date, p_amount: 100,
    p_odometer_km: km, p_liters: 10, p_fuel_type: "Gasolina comum", p_full_tank: true,
  });
  const add = (date, km, target = vehicle.id) => a.rpc("add_expense", {
    ...expenseInput(date, km), p_vehicle_id: target, p_category: "fuel",
  }).single();
  const edit = (id, date, km) => ({ ...expenseInput(date, km), p_expense_id: id });
  const identity = (id) => ({ ...tenant, p_expense_id: id });
  const readVehicle = (id = vehicle.id) => checked(a.from("vehicles").select("manual_odometer_km,odometer_km").eq("id", id).single());
  const first = await checked(add("2026-01-31", 0));
  const last = await checked(add("2026-02-02", 900));

  await denied(a.from("vehicles").insert({ tenant_id: accountA.tenantId, nickname: "Direto", make: "Teste", model: "RLS", model_year: 2026 }));
  await denied(a.from("vehicles").update({ nickname: "Direto" }).eq("id", vehicle.id));
  await denied(a.from("expense_records").insert({
    tenant_id: accountA.tenantId, vehicle_id: vehicle.id, category: "maintenance",
    kind: "Teste", title: "Direto", occurred_on: "2026-02-01", amount: 10,
  }));
  await denied(a.from("expense_records").update({ title: "Direto" }).eq("id", last.id));
  await denied(a.from("expense_records").delete().eq("id", last.id));

  await Promise.all([
    denied(b.rpc("create_vehicle", vehicleInput)),
    denied(b.rpc("update_vehicle", vehicleEdit)),
    denied(b.rpc("add_expense", { ...expenseInput("2026-02-02", 900), p_vehicle_id: vehicle.id, p_category: "fuel" })),
    denied(b.rpc("update_expense", edit(last.id, "2026-02-02", 900))),
    denied(b.rpc("void_expense", identity(last.id))),
    denied(b.rpc("restore_expense", identity(last.id))),
  ]);
  const ownB = { p_tenant_id: accountB.tenantId };
  await denied(b.rpc("update_vehicle", { ...vehicleEdit, ...ownB }), "P0002");
  await denied(b.rpc("add_expense", { ...expenseInput("2026-02-01", 500), ...ownB, p_vehicle_id: vehicle.id, p_category: "fuel" }), "P0002");
  await denied(b.rpc("update_expense", { ...edit(last.id, "2026-02-02", 900), ...ownB }), "P0002");
  assert.equal(await checked(b.rpc("void_expense", { ...identity(last.id), ...ownB })), false);
  assert.equal(await checked(b.rpc("restore_expense", { ...identity(last.id), ...ownB })), false);

  const sameDay = await checked(add("2026-02-02", 700));
  const equal = await checked(add("2026-02-01", 700));
  await denied(add("2026-02-01", 701), "23514");
  await denied(add("2026-02-01", null), "23514");
  const optional = await checked(a.rpc("add_expense", {
    ...expenseInput("2026-02-01", null), p_vehicle_id: vehicle.id, p_category: "maintenance",
    p_liters: null, p_fuel_type: null, p_full_tank: null,
  }).single());
  assert.equal(optional.odometer_km, null);
  assert.equal(first.odometer_km, 0);
  assert.equal(equal.odometer_km, sameDay.odometer_km);

  await checked(a.rpc("update_vehicle", { ...vehicleEdit, p_nickname: "Só apelido", p_manual_odometer_km: null }));
  assert.deepEqual(await readVehicle(), { manual_odometer_km: 500, odometer_km: 900 });
  const updated = await checked(a.rpc("update_expense", edit(last.id, "2026-02-02", 800)).single());
  assert.equal(updated.vehicle_id, vehicle.id);
  assert.equal(updated.category, "fuel");
  assert.equal((await readVehicle()).odometer_km, 800);
  assert.equal(await checked(a.rpc("void_expense", identity(last.id))), true);
  assert.equal((await readVehicle()).odometer_km, 700);
  assert.equal(await checked(a.rpc("restore_expense", identity(last.id))), true);
  assert.equal((await readVehicle()).odometer_km, 800);
  const secondSession = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  await checked(secondSession.auth.signInWithPassword({ email: accountA.email, password }));
  const staleForm = await readVehicle();
  assert.equal(staleForm.manual_odometer_km, 500);
  await checked(secondSession.rpc("update_vehicle", { ...vehicleEdit, p_manual_odometer_km: 1000 }));
  await checked(a.rpc("update_vehicle", { ...vehicleEdit, p_nickname: "Apelido do formulário antigo", p_manual_odometer_km: null }));
  assert.deepEqual(await readVehicle(), { manual_odometer_km: 1000, odometer_km: 1000 });

  const [, newHigh] = await Promise.all([
    checked(secondSession.rpc("update_vehicle", { ...vehicleEdit, p_manual_odometer_km: 1100 })),
    checked(add("2026-02-03", 1200)),
  ]);
  assert.deepEqual(await readVehicle(), { manual_odometer_km: 1100, odometer_km: 1200 });
  const [, voided] = await Promise.all([
    checked(secondSession.rpc("update_vehicle", { ...vehicleEdit, p_manual_odometer_km: 1050 })),
    checked(a.rpc("void_expense", identity(newHigh.id))),
  ]);
  assert.equal(voided, true);
  assert.deepEqual(await readVehicle(), { manual_odometer_km: 1050, odometer_km: 1050 });
  const [, restored] = await Promise.all([
    checked(secondSession.rpc("update_vehicle", { ...vehicleEdit, p_manual_odometer_km: 1150 })),
    checked(a.rpc("restore_expense", identity(newHigh.id))),
  ]);
  assert.equal(restored, true);
  assert.deepEqual(await readVehicle(), { manual_odometer_km: 1150, odometer_km: 1200 });

  const legacyVehicle = await createVehicle();
  const legacyRows = await checked(admin.from("expense_records").insert([
    { occurred_on: "2026-01-01", odometer_km: 900 },
    { occurred_on: "2026-01-02", odometer_km: 600 },
    { occurred_on: "2026-01-03", odometer_km: 300 },
  ].map((row) => ({
    ...row, tenant_id: accountA.tenantId, vehicle_id: legacyVehicle.id, category: "maintenance",
    kind: "Legado", title: "Legado", amount: 10, created_by: users[0],
  }))).select("id,occurred_on"));
  const legacyId = legacyRows.find((row) => row.occurred_on === "2026-01-02").id;
  const legacyEdit = { ...edit(legacyId, "2026-01-02", 600), p_liters: null, p_fuel_type: null, p_full_tank: null };
  await checked(a.rpc("update_expense", legacyEdit));
  await denied(a.rpc("update_expense", { ...legacyEdit, p_odometer_km: 601 }), "23514");
  await denied(a.rpc("update_expense", { ...legacyEdit, p_odometer_km: null }), "23514");
  await checked(a.rpc("update_expense", { ...legacyEdit, p_date: "2026-01-04", p_odometer_km: 900 }));

  const concurrentVehicle = await createVehicle();
  const results = await Promise.all([
    add("2026-02-04", 1200, concurrentVehicle.id),
    add("2026-02-05", 1100, concurrentVehicle.id),
  ]);
  assert.equal(results.filter((result) => !result.error).length, 1);
  assert.equal(results.find((result) => result.error).error.code, "23514");
  assert.equal((await readVehicle(concurrentVehicle.id)).odometer_km, results.find((result) => !result.error).data.odometer_km);

  const { data: visibleToA, error: readAError } = await accountA.client.from("vehicles").select("id").eq("id", vehicle.id);
  if (readAError || visibleToA.length !== 1) throw new Error("A conta proprietária não conseguiu ler o próprio veículo.");

  const { data: visibleToB, error: readBError } = await accountB.client.from("vehicles").select("id").eq("id", vehicle.id);
  if (readBError || visibleToB.length !== 0) throw new Error("RLS permitiu leitura cruzada entre tenants.");

  const disposable = await createVehicle();
  await checked(a.from("vehicles").delete().eq("id", disposable.id));
  assert.equal(await checked(a.from("vehicles").select("id").eq("id", disposable.id).maybeSingle()), null);

  const { error: subscriptionError } = await admin.from("billing_subscriptions").insert({
    tenant_id: accountA.tenantId,
    provider: "mercado_pago",
    external_subscription_id: `test-${suffix}`,
    plan_code: "test",
    status: "active",
  });
  if (subscriptionError) throw subscriptionError;

  const { data: billingA, error: billingAError } = await accountA.client.from("billing_subscriptions").select("id");
  const { data: billingB, error: billingBError } = await accountB.client.from("billing_subscriptions").select("id");
  if (billingAError || billingA.length !== 1) throw new Error("A conta proprietária não conseguiu ler a própria assinatura.");
  if (billingBError || billingB.length !== 0) throw new Error("RLS permitiu leitura cruzada de assinatura.");

  console.log("RLS_OK: permissões, seis RPCs, odômetros, concorrência e cobrança verificados.");
} finally {
  for (const id of tenants) {
    await admin.from("expense_records").delete().eq("tenant_id", id);
    await admin.from("tenants").delete().eq("id", id);
  }
  for (const id of users) await admin.auth.admin.deleteUser(id);
}
