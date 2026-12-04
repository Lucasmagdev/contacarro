-- Troca o teste com expiração por um plano gratuito permanente.
-- O status de cobrança deixa de controlar as escritas do núcleo do aplicativo.
-- Rollback lógico: uma migration futura pode reintroduzir planos temporários, sem
-- apagar contas ou dados já existentes.

alter table public.tenants
  drop constraint tenants_plan_check;

alter table public.tenants
  drop constraint tenants_subscription_status_check;

alter table public.tenants
  alter column trial_ends_at drop not null,
  alter column trial_ends_at drop default,
  alter column plan set default 'free',
  alter column subscription_status set default 'free';

update public.tenants
set
  plan = 'free',
  subscription_status = 'free',
  trial_ends_at = null
where subscription_status in ('trialing', 'expired');

alter table public.tenants
  add constraint tenants_plan_check
  check (plan in ('free', 'essential', 'plus', 'pro'));

alter table public.tenants
  add constraint tenants_subscription_status_check
  check (subscription_status in ('free', 'active', 'past_due', 'canceled'));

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
    where tm.tenant_id = p_tenant_id
      and tm.user_id = auth.uid()
  );
$$;
