import { useEffect, useState } from "react";
import { useAuth } from "@/data/auth";
import { cooldownLeft, sendVerificationEmail, useEmailVerification } from "@/data/emailVerification";
import { Mail } from "@/lib/icons";

/** Aviso discreto para quem entrou sem confirmar o e-mail. Não bloqueia o uso do app. */
export function EmailVerifyBanner() {
  const auth = useAuth();
  const verification = useEmailVerification(auth.user?.id);
  const [wait, setWait] = useState(0);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setWait(cooldownLeft());
    const timer = window.setInterval(() => setWait(cooldownLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const email = auth.user?.email;
  if (!email || verification.status !== "unverified") return null;

  async function send() {
    setError("");
    try {
      await sendVerificationEmail(email!);
      setSent(true);
      setWait(cooldownLeft());
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : "";
      setError(/rate limit|security purposes/i.test(message) ? "Aguarde um pouco para reenviar." : "Não foi possível enviar agora.");
    }
  }

  const seconds = Math.ceil(wait / 1000);
  return (
    <div data-email-banner className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-accent/25 bg-accent/[0.06] px-3.5 py-2.5 text-sm">
      <Mail className="h-4 w-4 shrink-0 text-accent-ink" />
      <p className="min-w-0 flex-1 text-ink">
        {sent ? <>Enviamos um link para <b>{email}</b>. Abra para confirmar.</> : <>Confirme seu e-mail <b>{email}</b> para assinar planos e receber avisos.</>}
        {error && <span role="alert" className="ml-1 font-semibold text-[#c2410c]">{error}</span>}
      </p>
      <button type="button" onClick={send} disabled={seconds > 0} className="rounded-lg px-2.5 py-1 text-sm font-bold text-accent-ink hover:bg-accent/10 disabled:opacity-60">
        {seconds > 0 ? `Reenviar em ${seconds}s` : sent ? "Reenviar" : "Enviar link"}
      </button>
    </div>
  );
}
