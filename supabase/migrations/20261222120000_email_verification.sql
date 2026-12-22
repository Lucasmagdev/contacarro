-- Cadastro sem confirmação prévia de e-mail.
-- Com "Confirm email" desligado no Supabase Auth, todo cadastro nasce com email_confirmed_at preenchido,
-- então o app passa a guardar a própria prova de posse do e-mail:
--   * link de acesso enviado ao e-mail (amr otp/magiclink), recuperação de senha, troca de e-mail ou convite;
--   * login pelo Google (amr oauth: o Google já verifica o e-mail);
--   * confirmação real feita antes da mudança (email_confirmed_at bem depois do created_at).
-- Só exige verificação para assinar plano e para envios de e-mail/avisos. O uso do app continua livre.
-- Aplicar ANTES de desligar "Confirm email" (mas a regra também funciona se aplicada depois).

create table public.email_verifications (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  method text not null,
  verified_at timestamptz not null default now()
);

alter table public.email_verifications enable row level security;

create policy email_verifications_select_own
  on public.email_verifications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.email_verifications from anon, authenticated;
grant select on table public.email_verifications to authenticated;

-- Confirmações reais já feitas (link de confirmação de cadastro) e contas Google existentes.
-- Cadastro auto-confirmado tem email_confirmed_at praticamente igual ao created_at e fica de fora.
insert into public.email_verifications (user_id, email, method, verified_at)
select
  u.id,
  lower(u.email),
  case when coalesce(u.raw_app_meta_data ->> 'provider', 'email') = 'email' then 'legacy_confirm' else 'legacy_oauth' end,
  coalesce(u.email_confirmed_at, now())
from auth.users u
where u.email is not null
  and u.email_confirmed_at is not null
  and (
    coalesce(u.raw_app_meta_data ->> 'provider', 'email') <> 'email'
    or u.email_confirmed_at > u.created_at + interval '10 seconds'
  )
on conflict (user_id) do nothing;

-- Registra a verificação quando a sessão atual prova a posse do e-mail e devolve se o usuário está verificado.
-- Só o banco grava (security definer); o cliente não consegue se marcar como verificado.
create or replace function public.mark_email_verified()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_method text;
  v_email text;
  v_provider text;
  v_confirmed_at timestamptz;
  v_created_at timestamptz;
begin
  if v_user_id is null then
    return false;
  end if;

  select lower(u.email), coalesce(u.raw_app_meta_data ->> 'provider', 'email'), u.email_confirmed_at, u.created_at
    into v_email, v_provider, v_confirmed_at, v_created_at
  from auth.users u
  where u.id = v_user_id;

  if v_email is null then
    return false;
  end if;

  select m ->> 'method'
    into v_method
  from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as m
  where m ->> 'method' in ('otp', 'magiclink', 'oauth', 'recovery', 'email_change', 'invite')
  limit 1;

  if v_method is null
     and v_confirmed_at is not null
     and (v_provider <> 'email' or v_confirmed_at > v_created_at + interval '10 seconds') then
    v_method := 'legacy_confirm';
  end if;

  if v_method is not null then
    insert into public.email_verifications (user_id, email, method, verified_at)
    values (v_user_id, v_email, v_method, now())
    on conflict (user_id) do update
      set email = excluded.email, method = excluded.method, verified_at = excluded.verified_at
      where public.email_verifications.email <> excluded.email;
  end if;

  return exists (
    select 1 from public.email_verifications v
    where v.user_id = v_user_id and v.email = v_email
  );
end;
$$;

revoke all on function public.mark_email_verified() from public, anon;
grant execute on function public.mark_email_verified() to authenticated;
