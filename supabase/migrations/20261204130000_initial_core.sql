-- ContaCarro: núcleo multi-tenant inicial.
--
-- Compatibilidade: esta migration apenas expande o banco. O app continua usando
-- localStorage até que src/data/store.ts seja migrado em uma etapa separada.
--
-- Rollback: não executar automaticamente depois de existirem dados. Em um projeto
-- ainda vazio, remover funções, políticas e tabelas na ordem inversa desta migration.
-- Com dados reais, restaurar backup ou aplicar uma migration corretiva adiante.

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete restrict,
  name text not null check (length(btrim(name)) between 1 and 80),
  plan text not null default 'essential'
    check (plan in ('essential', 'plus', 'pro')),
  subscription_status text not null default 'trialing'
    check (subscription_status in ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tenants_one_per_owner unique (owner_user_id)
);

create table public.tenant_members (
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  nickname text not null check (length(btrim(nickname)) between 1 and 60),
  make text not null check (length(btrim(make)) between 1 and 60),
  model text not null check (length(btrim(model)) between 1 and 80),
  model_year smallint not null check (model_year between 1886 and 2100),
  plate text not null default '' check (length(plate) <= 12),
  odometer_km integer not null default 0 check (odometer_km >= 0),
  fuel_type text not null default '' check (length(fuel_type) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vehicles_tenant_id_id_key unique (tenant_id, id)
);

create table public.expense_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  vehicle_id uuid not null,
  category text not null check (category in ('fuel', 'maintenance', 'documents', 'fines')),
  kind text not null check (length(btrim(kind)) between 1 and 80),
  title text not null check (length(btrim(title)) between 1 and 160),
  occurred_on date not null,
  amount numeric(12, 2) not null check (amount >= 0),
  odometer_km integer check (odometer_km is null or odometer_km >= 0),
  liters numeric(10, 3) check (liters is null or liters > 0),
  created_by uuid not null default auth.uid() references auth.users (id) on delete restrict,
  voided_at timestamptz,
  voided_by uuid references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expense_records_tenant_id_id_key unique (tenant_id, id),
  constraint expense_records_vehicle_fk
    foreign key (tenant_id, vehicle_id)
    references public.vehicles (tenant_id, id)
    on delete restrict,
  constraint expense_records_fuel_fields_check check (
    category <> 'fuel' or (odometer_km is not null and liters is not null)
  ),
  constraint expense_records_void_check check (
    (voided_at is null and voided_by is null)
    or (voided_at is not null and voided_by is not null)
  )
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  vehicle_id uuid not null,
  kind text not null check (kind in ('service', 'insurance', 'tax', 'tires', 'license')),
  title text not null check (length(btrim(title)) between 1 and 160),
  due_type text not null check (due_type in ('date', 'km')),
  due_on date,
  target_km integer check (target_km is null or target_km >= 0),
  interval_days integer check (interval_days is null or interval_days > 0),
  interval_km integer check (interval_km is null or interval_km > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reminders_tenant_id_id_key unique (tenant_id, id),
  constraint reminders_vehicle_fk
    foreign key (tenant_id, vehicle_id)
    references public.vehicles (tenant_id, id)
    on delete cascade,
  constraint reminders_due_shape_check check (
    (
      due_type = 'date'
      and due_on is not null
      and target_km is null
      and interval_days is not null
      and interval_km is null
    )
    or
    (
      due_type = 'km'
      and target_km is not null
      and due_on is null
      and interval_km is not null
      and interval_days is null
    )
  )
);

create table public.user_preferences (
  tenant_id uuid not null,
  user_id uuid not null,
  active_vehicle_id uuid,
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tenant_id, user_id),
  constraint user_preferences_member_fk
    foreign key (tenant_id, user_id)
    references public.tenant_members (tenant_id, user_id)
    on delete cascade,
  constraint user_preferences_vehicle_fk
    foreign key (tenant_id, active_vehicle_id)
    references public.vehicles (tenant_id, id)
    on delete set null
);

create index tenant_members_user_id_idx on public.tenant_members (user_id);
create index vehicles_tenant_id_idx on public.vehicles (tenant_id);
create index expense_records_tenant_vehicle_date_idx
  on public.expense_records (tenant_id, vehicle_id, occurred_on desc);
create index expense_records_tenant_category_date_idx
  on public.expense_records (tenant_id, category, occurred_on desc);
create index reminders_tenant_vehicle_idx on public.reminders (tenant_id, vehicle_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.protect_tenant_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id or new.tenant_id <> old.tenant_id then
    raise exception 'id e tenant_id não podem ser alterados';
  end if;
  return new;
end;
$$;

create trigger tenants_set_updated_at
before update on public.tenants
for each row execute function public.set_updated_at();

create trigger vehicles_set_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

create trigger vehicles_protect_tenant_identity
before update on public.vehicles
for each row execute function public.protect_tenant_identity();

create trigger expense_records_set_updated_at
before update on public.expense_records
for each row execute function public.set_updated_at();

create trigger expense_records_protect_tenant_identity
before update on public.expense_records
for each row execute function public.protect_tenant_identity();

create trigger reminders_set_updated_at
before update on public.reminders
for each row execute function public.set_updated_at();

create trigger reminders_protect_tenant_identity
before update on public.reminders
for each row execute function public.protect_tenant_identity();

create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();

create or replace function public.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members tm
    where tm.tenant_id = p_tenant_id
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_tenant_owner(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members tm
    where tm.tenant_id = p_tenant_id
      and tm.user_id = auth.uid()
      and tm.role = 'owner'
  );
$$;

create or replace function public.tenant_allows_writes(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members tm
    join public.tenants t on t.id = tm.tenant_id
    where tm.tenant_id = p_tenant_id
      and tm.user_id = auth.uid()
      and (
        t.subscription_status = 'active'
        or (
          t.subscription_status = 'trialing'
          and t.trial_ends_at > now()
        )
      )
  );
$$;

create or replace function public.create_tenant(p_name text default 'Minha garagem')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_tenant_id uuid;
  v_name text := coalesce(nullif(btrim(p_name), ''), 'Minha garagem');
begin
  if v_user_id is null then
    raise exception 'autenticação obrigatória';
  end if;

  if length(v_name) > 80 then
    raise exception 'nome do tenant deve ter no máximo 80 caracteres';
  end if;

  insert into public.tenants (owner_user_id, name)
  values (v_user_id, v_name)
  on conflict (owner_user_id) do update
    set owner_user_id = excluded.owner_user_id
  returning id into v_tenant_id;

  insert into public.tenant_members (tenant_id, user_id, role)
  values (v_tenant_id, v_user_id, 'owner')
  on conflict (tenant_id, user_id) do nothing;

  insert into public.user_preferences (tenant_id, user_id)
  values (v_tenant_id, v_user_id)
  on conflict (tenant_id, user_id) do nothing;

  return v_tenant_id;
end;
$$;

create or replace function public.void_expense(p_tenant_id uuid, p_expense_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.tenant_allows_writes(p_tenant_id) then
    raise exception 'tenant sem permissão de escrita';
  end if;

  update public.expense_records
  set voided_at = now(), voided_by = auth.uid()
  where tenant_id = p_tenant_id
    and id = p_expense_id
    and voided_at is null;

  return found;
end;
$$;

create or replace function public.restore_expense(p_tenant_id uuid, p_expense_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.tenant_allows_writes(p_tenant_id) then
    raise exception 'tenant sem permissão de escrita';
  end if;

  update public.expense_records
  set voided_at = null, voided_by = null
  where tenant_id = p_tenant_id
    and id = p_expense_id
    and voided_at is not null;

  return found;
end;
$$;

alter table public.tenants enable row level security;
alter table public.tenant_members enable row level security;
alter table public.vehicles enable row level security;
alter table public.expense_records enable row level security;
alter table public.reminders enable row level security;
alter table public.user_preferences enable row level security;

create policy tenants_select_member
on public.tenants for select
to authenticated
using (public.is_tenant_member(id));

create policy tenant_members_select_member
on public.tenant_members for select
to authenticated
using (public.is_tenant_member(tenant_id));

create policy vehicles_select_member
on public.vehicles for select
to authenticated
using (public.is_tenant_member(tenant_id));

create policy vehicles_insert_active
on public.vehicles for insert
to authenticated
with check (public.tenant_allows_writes(tenant_id));

create policy vehicles_update_active
on public.vehicles for update
to authenticated
using (public.tenant_allows_writes(tenant_id))
with check (public.tenant_allows_writes(tenant_id));

create policy vehicles_delete_active
on public.vehicles for delete
to authenticated
using (public.tenant_allows_writes(tenant_id));

create policy expense_records_select_member
on public.expense_records for select
to authenticated
using (public.is_tenant_member(tenant_id));

create policy expense_records_insert_active
on public.expense_records for insert
to authenticated
with check (
  public.tenant_allows_writes(tenant_id)
  and created_by = auth.uid()
  and voided_at is null
  and voided_by is null
);

create policy reminders_select_member
on public.reminders for select
to authenticated
using (public.is_tenant_member(tenant_id));

create policy reminders_insert_active
on public.reminders for insert
to authenticated
with check (public.tenant_allows_writes(tenant_id));

create policy reminders_update_active
on public.reminders for update
to authenticated
using (public.tenant_allows_writes(tenant_id))
with check (public.tenant_allows_writes(tenant_id));

create policy reminders_delete_active
on public.reminders for delete
to authenticated
using (public.tenant_allows_writes(tenant_id));

create policy user_preferences_select_self
on public.user_preferences for select
to authenticated
using (
  user_id = auth.uid()
  and public.is_tenant_member(tenant_id)
);

create policy user_preferences_insert_self
on public.user_preferences for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.tenant_allows_writes(tenant_id)
);

create policy user_preferences_update_self
on public.user_preferences for update
to authenticated
using (
  user_id = auth.uid()
  and public.tenant_allows_writes(tenant_id)
)
with check (
  user_id = auth.uid()
  and public.tenant_allows_writes(tenant_id)
);

revoke all on table public.tenants from anon, authenticated;
revoke all on table public.tenant_members from anon, authenticated;
revoke all on table public.vehicles from anon, authenticated;
revoke all on table public.expense_records from anon, authenticated;
revoke all on table public.reminders from anon, authenticated;
revoke all on table public.user_preferences from anon, authenticated;

grant select on table public.tenants to authenticated;
grant select on table public.tenant_members to authenticated;
grant select, insert, update, delete on table public.vehicles to authenticated;
grant select, insert on table public.expense_records to authenticated;
grant select, insert, update, delete on table public.reminders to authenticated;
grant select, insert, update on table public.user_preferences to authenticated;

revoke all on function public.is_tenant_member(uuid) from public, anon;
revoke all on function public.is_tenant_owner(uuid) from public, anon;
revoke all on function public.tenant_allows_writes(uuid) from public, anon;
revoke all on function public.create_tenant(text) from public, anon;
revoke all on function public.void_expense(uuid, uuid) from public, anon;
revoke all on function public.restore_expense(uuid, uuid) from public, anon;

grant execute on function public.is_tenant_member(uuid) to authenticated;
grant execute on function public.is_tenant_owner(uuid) to authenticated;
grant execute on function public.tenant_allows_writes(uuid) to authenticated;
grant execute on function public.create_tenant(text) to authenticated;
grant execute on function public.void_expense(uuid, uuid) to authenticated;
grant execute on function public.restore_expense(uuid, uuid) to authenticated;

