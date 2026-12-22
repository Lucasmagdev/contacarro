import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Mail } from "@/lib/icons";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { authActions, recallEmail, useAuth } from "@/data/auth";
import { BenefitText } from "@/components/BenefitText";
import { PAID_BENEFITS, personalOffer } from "@/data/plans";
import { formatMoney } from "@/lib/format";
import { checkSignup } from "@/lib/signup-guard";

type Search = { modo?: "cadastro" | "recuperar"; recuperar?: boolean; confirmado?: boolean; email?: string };

export const Route = createFileRoute("/entrar")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    modo: search["modo"] === "cadastro" || search["modo"] === "recuperar" ? search["modo"] : undefined,
    recuperar: search["recuperar"] === true || search["recuperar"] === "true" ? true : undefined,
    confirmado: search["confirmado"] === true || search["confirmado"] === "true" ? true : undefined,
    email: typeof search["email"] === "string" ? search["email"] : undefined,
  }),
  head: () => ({ meta: [{ title: "Entrar · ContaCarro" }] }),
  component: AuthPage,
});

function messageFor(error: unknown) {
  const message = error instanceof Error ? error.message : "Não foi possível concluir. Tente novamente.";
  if (/invalid login credentials/i.test(message)) return "E-mail ou senha incorretos.";
  if (/user already registered/i.test(message)) return "Este e-mail já possui uma conta.";
  if (/password should be at least/i.test(message)) return "A senha deve ter pelo menos 6 caracteres.";
  if (/email rate limit/i.test(message)) return "Muitos e-mails enviados. Aguarde alguns minutos.";
  return message;
}

function AuthPage() {
  const search = Route.useSearch();
  const auth = useAuth();
  const recoverySession = auth.recovery || search.recuperar;
  const [mode, setMode] = useState<"login" | "register" | "forgot" | "new-password">(
    recoverySession ? "new-password" : search.modo === "cadastro" ? "register" : search.modo === "recuperar" ? "forgot" : "login",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState(search.email ?? "");
  const [confirmed, setConfirmed] = useState(Boolean(search.confirmado));
  const [password, setPassword] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!email) setEmail(recallEmail());
    // só na primeira montagem: o e-mail lembrado não deve sobrescrever o que a pessoa digita
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (auth.status === "authenticated" && mode !== "new-password") return <Navigate to="/app" />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "login") await authActions.signIn(email.trim(), password);
      if (mode === "register") {
        const check = checkSignup(email, trap);
        if (!check.ok) {
          // Robô (campo escondido preenchido): finge sucesso e não chama o Supabase.
          if (check.reason === "bot") setNotice("Conta criada. Abra o e-mail enviado para confirmar seu acesso.");
          else setError(check.message);
          return;
        }
        const result = await authActions.signUp(name.trim(), check.email, password);
        // Com "Confirm email" desligado, o cadastro já volta com sessão e a página leva direto ao app.
        if (result.needsEmailConfirmation) setNotice("Conta criada. Abra o e-mail enviado para confirmar seu acesso.");
      }
      if (mode === "forgot") {
        await authActions.resetPassword(email.trim());
        setNotice("Enviamos um link para você criar uma nova senha.");
      }
      if (mode === "new-password") {
        await authActions.updatePassword(password);
        setNotice("Senha atualizada. Você já pode acessar sua garagem.");
        setMode("login");
      }
    } catch (nextError) {
      setError(messageFor(nextError));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true); setError("");
    try {
      await authActions.signInWithGoogle();
    } catch (nextError) {
      setError(messageFor(nextError));
      setBusy(false);
    }
  }

  const title = mode === "register" ? "Crie sua conta grátis" : mode === "forgot" ? "Recupere sua senha" : mode === "new-password" ? "Crie uma nova senha" : "Entre no ContaCarro";
  const description = mode === "register" ? "Sua garagem fica sincronizada em todos os seus dispositivos." : mode === "forgot" ? "Informe seu e-mail para receber o link de recuperação." : mode === "new-password" ? "Escolha uma senha segura para continuar." : "Acesse seus carros, gastos e lembretes.";
  const input = "mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-3 text-[15px] text-white placeholder:text-slate-500 outline-none focus:border-[#8eb0ff] focus:ring-2 focus:ring-[#8eb0ff]/25";
  const offer = personalOffer();

  return (
    <main className="landing-root min-h-screen bg-[#101a28] px-4 py-[max(1.25rem,env(safe-area-inset-top))] text-white sm:grid sm:place-items-center sm:py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Voltar para o início"><BrandLogo onDark className="h-10 w-auto" /></Link>
          <Link to="/" className="flex items-center gap-1 text-sm font-medium text-slate-300"><ArrowLeft className="h-4 w-4" /> Início</Link>
        </div>
        <section className="mt-8 border-y border-white/10 bg-white/[0.045] px-5 py-7 sm:rounded-2xl sm:border sm:p-8">
          <h1 className="text-2xl font-bold tracking-[-0.02em]">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>

          {mode === "register" && !notice && (
            <div className="mt-5 rounded-2xl bg-[#8eb0ff]/10 p-4 ring-1 ring-[#8eb0ff]/30">
              <p className="text-sm font-bold">Grátis para começar, sem cartão.</p>
              <p className="mt-1 text-sm leading-6 text-slate-300">
                Quer ir além? O plano Pessoal anual sai {formatMoney(offer.yearlyPerMonth)}/mês ({formatMoney(offer.yearly)} cobrados uma vez por ano; mensal: {formatMoney(offer.monthly)}).
              </p>
              <ul className="mt-2 grid gap-1 text-xs text-slate-300">
                {PAID_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-1.5"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34d399]" /> <BenefitText text={benefit} /></li>
                ))}
              </ul>
            </div>
          )}

          {!notice && (mode === "login" || mode === "register") && (
            <div className="mt-6">
              <button type="button" onClick={google} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3.5 font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-60">
                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
                {mode === "register" ? "Cadastrar com Google" : "Entrar com Google"}
              </button>
              <p className="mt-3 text-center text-xs text-slate-400">Ao continuar, você concorda com os <Link to="/termos" className="underline">Termos de Uso</Link> e a <Link to="/privacidade" className="underline">Política de Privacidade</Link>.</p>
              <p className="mt-4 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-white/10" />ou com e-mail<span className="h-px flex-1 bg-white/10" /></p>
            </div>
          )}

          {confirmed && !notice && auth.status !== "loading" && (
            <p role="status" className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-400/10 p-3 text-sm font-medium text-emerald-200 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> E-mail confirmado. Entre com sua senha para continuar.
            </p>
          )}

          {notice ? (
            <div className="mt-6 rounded-xl bg-emerald-400/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="mb-2 h-5 w-5" />{notice}
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
              {mode === "register" && (
                <label className="text-sm font-semibold">Seu nome
                  <input required value={name} onChange={(event) => setName(event.target.value)} className={input} autoComplete="name" autoFocus />
                </label>
              )}
              {mode === "register" && (
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>Empresa
                    <input tabIndex={-1} autoComplete="off" name="empresa" value={trap} onChange={(event) => setTrap(event.target.value)} />
                  </label>
                </div>
              )}
              {mode !== "new-password" && (
                <label className="text-sm font-semibold">E-mail
                  <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={input} autoComplete="email" autoFocus={mode !== "register" && !email} inputMode="email" />
                </label>
              )}
              {(mode === "login" || mode === "register" || mode === "new-password") && (
                <label className="text-sm font-semibold">{mode === "new-password" ? "Nova senha" : "Senha"}
                  <input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={input} autoComplete={mode === "login" ? "current-password" : "new-password"} autoFocus={mode === "new-password" || (mode === "login" && Boolean(email))} />
                  {mode !== "login" && <span className="mt-1 block text-xs font-normal text-slate-400">Mínimo de 6 caracteres.</span>}
                </label>
              )}
              {error && <p role="alert" className="text-sm font-semibold text-[#ff8f75]">{error}</p>}
              <button disabled={busy} className="mt-1 rounded-xl bg-accent px-5 py-3.5 font-bold text-white hover:brightness-110 disabled:opacity-60">
                {busy ? "Aguarde…" : mode === "register" ? "Criar conta grátis" : mode === "forgot" ? "Enviar link" : mode === "new-password" ? "Salvar nova senha" : "Entrar"}
              </button>
            </form>
          )}

          {!notice && mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setError(""); }} className="mt-4 w-full text-sm font-medium text-[#8eb0ff]">Esqueci minha senha</button>}
          {!notice && mode === "forgot" && <button type="button" onClick={() => setMode("login")} className="mt-4 w-full text-sm font-medium text-[#8eb0ff]">Voltar para entrar</button>}
          {mode !== "forgot" && mode !== "new-password" && (
            <p className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-300">
              {mode === "login" ? "Ainda não tem conta?" : "Já possui uma conta?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setNotice(""); }} className="font-bold text-[#8eb0ff]">
                {mode === "login" ? "Cadastre-se grátis" : "Entrar"}
              </button>
            </p>
          )}
          {notice && <button type="button" onClick={() => { setNotice(""); setMode("login"); }} className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-bold text-[#8eb0ff]"><Mail className="h-4 w-4" /> Voltar para entrar</button>}
        </section>
      </div>
    </main>
  );
}
