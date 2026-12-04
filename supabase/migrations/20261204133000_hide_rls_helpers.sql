-- Funções auxiliares da RLS ficam fora dos schemas expostos pelo Data API.

create schema if not exists app_private;

revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated;

create or replace function app_private.is_tenant_member(p_tenant_id uuid)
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

create or replace function app_private.is_tenant_owner(p_tenant_id uuid)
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

create or replace function app_private.tenant_allows_writes(p_tenant_id uuid)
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

grant execute on function app_private.is_tenant_member(uuid) to authenticated;
grant execute on function app_private.is_tenant_owner(uuid) to authenticated;
grant execute on function app_private.tenant_allows_writes(uuid) to authenticated;

alter policy tenants_select_member
on public.tenants
using (app_private.is_tenant_member(id));

alter policy tenant_members_select_member
on public.tenant_members
using (app_private.is_tenant_member(tenant_id));

alter policy vehicles_select_member
on public.vehicles
using (app_private.is_tenant_member(tenant_id));

alter policy vehicles_insert_active
on public.vehicles
with check (app_private.tenant_allows_writes(tenant_id));

alter policy vehicles_update_active
on public.vehicles
using (app_private.tenant_allows_writes(tenant_id))
with check (app_private.tenant_allows_writes(tenant_id));

alter policy vehicles_delete_active
on public.vehicles
using (app_private.tenant_allows_writes(tenant_id));

alter policy expense_records_select_member
on public.expense_records
using (app_private.is_tenant_member(tenant_id));

alter policy expense_records_insert_active
on public.expense_records
with check (
  app_private.tenant_allows_writes(tenant_id)
  and created_by = auth.uid()
  and voided_at is null
  and voided_by is null
);

alter policy reminders_select_member
on public.reminders
using (app_private.is_tenant_member(tenant_id));

alter policy reminders_insert_active
on public.reminders
with check (app_private.tenant_allows_writes(tenant_id));

alter policy reminders_update_active
on public.reminders
using (app_private.tenant_allows_writes(tenant_id))
with check (app_private.tenant_allows_writes(tenant_id));

alter policy reminders_delete_active
on public.reminders
using (app_private.tenant_allows_writes(tenant_id));

alter policy user_preferences_select_self
on public.user_preferences
using (
  user_id = auth.uid()
  and app_private.is_tenant_member(tenant_id)
);

alter policy user_preferences_insert_self
on public.user_preferences
with check (
  user_id = auth.uid()
  and app_private.tenant_allows_writes(tenant_id)
);

alter policy user_preferences_update_self
on public.user_preferences
using (
  user_id = auth.uid()
  and app_private.tenant_allows_writes(tenant_id)
)
with check (
  user_id = auth.uid()
  and app_private.tenant_allows_writes(tenant_id)
);

create or replace function public.void_expense(p_tenant_id uuid, p_expense_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not app_private.tenant_allows_writes(p_tenant_id) then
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
  if not app_private.tenant_allows_writes(p_tenant_id) then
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

revoke execute on function public.is_tenant_member(uuid) from authenticated;
revoke execute on function public.is_tenant_owner(uuid) from authenticated;
revoke execute on function public.tenant_allows_writes(uuid) from authenticated;
