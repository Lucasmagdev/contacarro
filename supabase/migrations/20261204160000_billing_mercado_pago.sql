-- Cobrança via Mercado Pago (assinaturas). Escritas somente via service_role,
-- chamadas pela Edge Function mp-webhook. O plano grátis continua permanente:
-- cancelar uma assinatura volta o tenant para 'free', sem bloquear dados.
-- Rollback lógico: reverter o check de plan e dropar a função abaixo.

alter table public.tenants
  drop constraint tenants_plan_check;

alter table public.tenants
  add constraint tenants_plan_check
  check (plan in ('free', 'personal', 'essential', 'plus', 'pro'));

create or replace function public.billing_apply_mp_subscription(
  p_event_id text,
  p_event_type text,
  p_payload jsonb,
  p_payer_email text,
  p_external_subscription_id text,
  p_external_customer_id text,
  p_plan_code text,
  p_base_plan text,
  p_status text,
  p_period_ends_at timestamptz
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_status text;
  v_tenant_id uuid;
begin
  if p_base_plan not in ('personal', 'essential', 'plus', 'pro') then
    raise exception 'plano base inválido: %', p_base_plan;
  end if;
  if p_status not in ('pending', 'active', 'past_due', 'canceled', 'expired') then
    raise exception 'status inválido: %', p_status;
  end if;

  -- Idempotência: evento já processado não é reaplicado.
  insert into app_private.billing_webhook_events (provider, external_event_id, event_type, payload)
  values ('mercado_pago', p_event_id, p_event_type, p_payload)
  on conflict (provider, external_event_id) do nothing;

  select status into v_event_status
  from app_private.billing_webhook_events
  where provider = 'mercado_pago' and external_event_id = p_event_id;

  if v_event_status = 'processed' then
    return 'duplicate';
  end if;

  select t.id into v_tenant_id
  from public.tenants t
  join auth.users u on u.id = t.owner_user_id
  where lower(u.email) = lower(btrim(coalesce(p_payer_email, '')))
  limit 1;

  if v_tenant_id is null then
    update app_private.billing_webhook_events
    set status = 'failed', error_message = 'tenant não encontrado pelo e-mail do pagador'
    where provider = 'mercado_pago' and external_event_id = p_event_id;
    return 'tenant_not_found';
  end if;

  insert into public.billing_subscriptions (
    tenant_id, provider, external_customer_id, external_subscription_id,
    plan_code, status, current_period_ends_at, canceled_at
  )
  values (
    v_tenant_id, 'mercado_pago', p_external_customer_id, p_external_subscription_id,
    p_plan_code, p_status, p_period_ends_at,
    case when p_status = 'canceled' then now() end
  )
  on conflict (provider, external_subscription_id) do update
  set plan_code = excluded.plan_code,
      status = excluded.status,
      external_customer_id = coalesce(excluded.external_customer_id, public.billing_subscriptions.external_customer_id),
      current_period_ends_at = excluded.current_period_ends_at,
      canceled_at = case
        when excluded.status = 'canceled' then coalesce(public.billing_subscriptions.canceled_at, now())
        else null
      end;

  if p_status = 'active' then
    update public.tenants
    set plan = p_base_plan, subscription_status = 'active'
    where id = v_tenant_id;
  elsif p_status = 'past_due' then
    update public.tenants
    set subscription_status = 'past_due'
    where id = v_tenant_id;
  elsif p_status in ('canceled', 'expired') then
    update public.tenants
    set plan = 'free', subscription_status = 'canceled'
    where id = v_tenant_id
      and not exists (
        select 1 from public.billing_subscriptions s
        where s.tenant_id = v_tenant_id
          and s.status = 'active'
          and s.external_subscription_id <> p_external_subscription_id
      );
  end if;

  update app_private.billing_webhook_events
  set status = 'processed', processed_at = now(), error_message = null
  where provider = 'mercado_pago' and external_event_id = p_event_id;

  return 'applied';
end;
$$;

revoke all on function public.billing_apply_mp_subscription(
  text, text, jsonb, text, text, text, text, text, text, timestamptz
) from public, anon, authenticated;

grant execute on function public.billing_apply_mp_subscription(
  text, text, jsonb, text, text, text, text, text, text, timestamptz
) to service_role;
