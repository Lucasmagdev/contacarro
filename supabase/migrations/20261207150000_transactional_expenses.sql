-- Publicar com a versão do app que usa as RPCs, pois a escrita direta é revogada.
begin;

alter table public.vehicles add column manual_odometer_km integer;
update public.vehicles set manual_odometer_km = odometer_km;
alter table public.vehicles
  alter column manual_odometer_km set default 0,
  alter column manual_odometer_km set not null,
  add constraint vehicles_manual_odometer_km_check check (manual_odometer_km >= 0);

create function app_private.sync_vehicle_odometer(p_tenant_id uuid, p_vehicle_id uuid)
returns public.vehicles
language sql
set search_path = ''
as $$
  update public.vehicles v
  set odometer_km = greatest(v.manual_odometer_km, (
    select max(e.odometer_km) from public.expense_records e
    where e.tenant_id = v.tenant_id and e.vehicle_id = v.id and e.voided_at is null
  ))
  where v.tenant_id = p_tenant_id and v.id = p_vehicle_id
  returning v.*;
$$;

update public.vehicles v
set odometer_km = greatest(v.manual_odometer_km, (
  select max(e.odometer_km) from public.expense_records e
  where e.tenant_id = v.tenant_id and e.vehicle_id = v.id and e.voided_at is null
));

create function app_private.lock_vehicle(p_tenant_id uuid, p_vehicle_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.vehicles v
  where v.tenant_id = p_tenant_id and v.id = p_vehicle_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'Veículo não encontrado.';
  end if;
end;
$$;

create function app_private.lock_expense_vehicle(p_tenant_id uuid, p_expense_id uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  vehicle_id uuid;
begin
  select e.vehicle_id into vehicle_id
  from public.expense_records e
  where e.tenant_id = p_tenant_id and e.id = p_expense_id;
  if not found then return null; end if;
  perform app_private.lock_vehicle(p_tenant_id, vehicle_id);
  return vehicle_id;
end;
$$;

create function app_private.validate_expense_odometer(
  p_tenant_id uuid, p_vehicle_id uuid, p_expense_id uuid, p_category text,
  p_date date, p_km integer, p_old_date date, p_old_km integer
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  min_km integer;
  max_km integer;
begin
  if (p_km is null and p_category = 'fuel') or p_km < 0 then
    raise exception using errcode = '23514', message = 'Informe uma quilometragem válida.';
  end if;
  select max(e.odometer_km) filter (where e.occurred_on < p_date),
         min(e.odometer_km) filter (where e.occurred_on > p_date)
  into min_km, max_km
  from public.expense_records e
  where e.tenant_id = p_tenant_id and e.vehicle_id = p_vehicle_id
    and e.voided_at is null and e.id is distinct from p_expense_id;

  if min_km > max_km and p_date = p_old_date and p_km is not distinct from p_old_km then
    return;
  end if;
  if min_km > max_km or p_km < min_km or p_km > max_km then
    raise exception using errcode = '23514',
      message = 'A quilometragem não é compatível com os registros anteriores e posteriores a essa data.';
  end if;
end;
$$;

create function public.create_vehicle(
  p_tenant_id uuid, p_nickname text, p_make text, p_model text, p_model_year integer,
  p_plate text, p_manual_odometer_km integer, p_fuel_type text
)
returns public.vehicles
language plpgsql security definer set search_path = ''
as $$
declare
  result public.vehicles;
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  insert into public.vehicles (tenant_id, nickname, make, model, model_year, plate, manual_odometer_km, odometer_km, fuel_type)
  values (p_tenant_id, p_nickname, p_make, p_model, p_model_year, p_plate, p_manual_odometer_km, p_manual_odometer_km, p_fuel_type)
  returning * into result;
  return result;
end;
$$;

create function public.update_vehicle(
  p_tenant_id uuid, p_vehicle_id uuid, p_nickname text, p_make text, p_model text,
  p_model_year integer, p_plate text, p_manual_odometer_km integer, p_fuel_type text
)
returns public.vehicles
language plpgsql security definer set search_path = ''
as $$
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  perform app_private.lock_vehicle(p_tenant_id, p_vehicle_id);
  update public.vehicles
  set nickname = p_nickname, make = p_make, model = p_model, model_year = p_model_year,
      plate = p_plate, manual_odometer_km = coalesce(p_manual_odometer_km, manual_odometer_km), fuel_type = p_fuel_type
  where tenant_id = p_tenant_id and id = p_vehicle_id;
  return app_private.sync_vehicle_odometer(p_tenant_id, p_vehicle_id);
end;
$$;

create function public.add_expense(
  p_tenant_id uuid, p_vehicle_id uuid, p_category text, p_kind text, p_title text,
  p_date date, p_amount numeric, p_odometer_km integer, p_liters numeric,
  p_fuel_type text, p_full_tank boolean
)
returns public.expense_records
language plpgsql security definer set search_path = ''
as $$
declare
  result public.expense_records;
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  perform app_private.lock_vehicle(p_tenant_id, p_vehicle_id);
  perform app_private.validate_expense_odometer(p_tenant_id, p_vehicle_id, null, p_category, p_date, p_odometer_km, null, null);
  insert into public.expense_records (
    tenant_id, vehicle_id, category, kind, title, occurred_on, amount, odometer_km, liters, fuel_type, full_tank
  ) values (
    p_tenant_id, p_vehicle_id, p_category, p_kind, p_title, p_date, p_amount, p_odometer_km, p_liters, p_fuel_type, p_full_tank
  ) returning * into result;
  perform app_private.sync_vehicle_odometer(p_tenant_id, p_vehicle_id);
  return result;
end;
$$;

create function public.update_expense(
  p_tenant_id uuid, p_expense_id uuid, p_kind text, p_title text, p_date date,
  p_amount numeric, p_odometer_km integer, p_liters numeric, p_fuel_type text, p_full_tank boolean
)
returns public.expense_records
language plpgsql security definer set search_path = ''
as $$
declare
  target_vehicle uuid;
  current_row public.expense_records;
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  target_vehicle := app_private.lock_expense_vehicle(p_tenant_id, p_expense_id);
  select e.* into current_row from public.expense_records e
  where e.tenant_id = p_tenant_id and e.vehicle_id = target_vehicle
    and e.id = p_expense_id and e.voided_at is null;
  if not found then
    raise exception using errcode = 'P0002', message = 'Gasto ativo não encontrado.';
  end if;
  perform app_private.validate_expense_odometer(
    p_tenant_id, target_vehicle, p_expense_id, current_row.category,
    p_date, p_odometer_km, current_row.occurred_on, current_row.odometer_km
  );
  update public.expense_records
  set kind = p_kind, title = p_title, occurred_on = p_date, amount = p_amount,
      odometer_km = p_odometer_km, liters = p_liters, fuel_type = p_fuel_type, full_tank = p_full_tank
  where tenant_id = p_tenant_id and vehicle_id = target_vehicle and id = p_expense_id
  returning * into current_row;
  perform app_private.sync_vehicle_odometer(p_tenant_id, target_vehicle);
  return current_row;
end;
$$;

create or replace function public.void_expense(p_tenant_id uuid, p_expense_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  target_vehicle uuid;
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  target_vehicle := app_private.lock_expense_vehicle(p_tenant_id, p_expense_id);
  update public.expense_records
  set voided_at = pg_catalog.now(), voided_by = auth.uid()
  where tenant_id = p_tenant_id and vehicle_id = target_vehicle
    and id = p_expense_id and voided_at is null;
  if not found then return false; end if;
  perform app_private.sync_vehicle_odometer(p_tenant_id, target_vehicle);
  return true;
end;
$$;

create or replace function public.restore_expense(p_tenant_id uuid, p_expense_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  target_vehicle uuid;
  current_row public.expense_records;
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
    raise exception using errcode = '42501', message = 'tenant sem permissão de escrita';
  end if;
  target_vehicle := app_private.lock_expense_vehicle(p_tenant_id, p_expense_id);
  select e.* into current_row from public.expense_records e
  where e.tenant_id = p_tenant_id and e.vehicle_id = target_vehicle
    and e.id = p_expense_id and e.voided_at is not null;
  if not found then return false; end if;
  perform app_private.validate_expense_odometer(
    p_tenant_id, target_vehicle, p_expense_id, current_row.category,
    current_row.occurred_on, current_row.odometer_km, null, null
  );
  update public.expense_records
  set voided_at = null, voided_by = null
  where tenant_id = p_tenant_id and vehicle_id = target_vehicle and id = p_expense_id;
  perform app_private.sync_vehicle_odometer(p_tenant_id, target_vehicle);
  return true;
end;
$$;

revoke all on function app_private.sync_vehicle_odometer(uuid, uuid),
  app_private.lock_vehicle(uuid, uuid), app_private.lock_expense_vehicle(uuid, uuid),
  app_private.validate_expense_odometer(uuid, uuid, uuid, text, date, integer, date, integer)
  from public, anon, authenticated, service_role;

revoke execute on function
  public.create_vehicle(uuid, text, text, text, integer, text, integer, text),
  public.update_vehicle(uuid, uuid, text, text, text, integer, text, integer, text),
  public.add_expense(uuid, uuid, text, text, text, date, numeric, integer, numeric, text, boolean),
  public.update_expense(uuid, uuid, text, text, date, numeric, integer, numeric, text, boolean),
  public.void_expense(uuid, uuid), public.restore_expense(uuid, uuid)
  from public, anon, authenticated, service_role;

grant execute on function
  public.create_vehicle(uuid, text, text, text, integer, text, integer, text),
  public.update_vehicle(uuid, uuid, text, text, text, integer, text, integer, text),
  public.add_expense(uuid, uuid, text, text, text, date, numeric, integer, numeric, text, boolean),
  public.update_expense(uuid, uuid, text, text, date, numeric, integer, numeric, text, boolean),
  public.void_expense(uuid, uuid), public.restore_expense(uuid, uuid)
  to authenticated;

revoke insert, update on public.vehicles from public, anon, authenticated;
revoke insert, update, delete on public.expense_records from public, anon, authenticated;
drop policy vehicles_insert_active on public.vehicles;
drop policy vehicles_update_active on public.vehicles;
drop policy expense_records_insert_active on public.expense_records;

commit;
