-- Fundação neutra de cobrança. Não cria paywall nem limita o plano grátis.
-- Escritas pertencem exclusivamente a webhooks/serviços privilegiados.

create table public.billing_subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  provider text not null check (provider in ('mercado_pago', 'google_play', 'apple_store')),
  external_customer_id text,
  external_subscription_id text not null,
  plan_code text not null check (length(btrim(plan_code)) between 1 and 60),
  status text not null check (status in ('pending', 'active', 'past_due', 'canceled', 'expired')),
  current_period_started_at timestamptz,
  current_period_ends_at timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint billing_subscriptions_provider_external_key unique (provider, external_subscription_id),
  constraint billing_subscriptions_tenant_id_id_key unique (tenant_id, id)
);

create index billing_subscriptions_tenant_status_idx
  on public.billing_subscriptions (tenant_id, status);

create trigger billing_subscriptions_set_updated_at
before update on public.billing_subscriptions
for each row execute function public.set_updated_at();

create trigger billing_subscriptions_protect_tenant_identity
before update on public.billing_subscriptions
for each row execute function public.protect_tenant_identity();

alter table public.billing_subscriptions enable row level security;

create policy billing_subscriptions_select_member
on public.billing_subscriptions for select
to authenticated
using (app_private.is_tenant_member(tenant_id));

revoke all on table public.billing_subscriptions from anon, authenticated;
grant select on table public.billing_subscriptions to authenticated;

create table app_private.billing_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('mercado_pago', 'google_play', 'apple_store')),
  external_event_id text not null,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'processed', 'failed')),
  processed_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  constraint billing_webhook_events_provider_event_key unique (provider, external_event_id)
);

revoke all on table app_private.billing_webhook_events from public, anon, authenticated;
