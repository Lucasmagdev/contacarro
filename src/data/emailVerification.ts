import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

/**
 * "E-mail verificado" do ContaCarro, separado do email_confirmed_at do Supabase
 * (com "Confirm email" desligado, o Supabase marca todo cadastro como confirmado).
 * Verificado = a pessoa abriu um link de acesso enviado ao e-mail, ou entrou pelo Google.
 * O registro fica em public.email_verifications e só o banco grava (RPC mark_email_verified).
 */
export type VerificationState = { status: "unknown" | "checking" | "verified" | "unverified"; userId: string | null };

const COOLDOWN_MS = 60_000;
const COOLDOWN_KEY = "contacarro:verificacao-enviada-em";

let state: VerificationState = { status: "unknown", userId: null };
const listeners = new Set<() => void>();
const publish = (next: VerificationState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

/** Consulta (e registra, se a sessão veio de link por e-mail ou Google) o estado de verificação. */
export async function refreshVerification(userId: string) {
  if (state.userId === userId && (state.status === "checking" || state.status === "verified")) return;
  publish({ status: "checking", userId });
  const { data, error } = await supabase.rpc("mark_email_verified");
  if (state.userId !== userId) return;
  // Falha na consulta: não bloqueia o uso do app; trata como não verificado (só afeta assinatura e envios).
  publish({ status: !error && data === true ? "verified" : "unverified", userId });
}

export function resetVerification() {
  publish({ status: "unknown", userId: null });
}

export function useEmailVerification(userId: string | null | undefined): VerificationState {
  useEffect(() => {
    if (userId) void refreshVerification(userId);
    else if (state.userId) resetVerification();
  }, [userId]);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

/** Milissegundos até poder reenviar (0 = pode enviar). Limite no cliente: 1 envio a cada 60 s. */
export function cooldownLeft(now = Date.now()) {
  try {
    const sentAt = Number(localStorage.getItem(COOLDOWN_KEY) ?? 0);
    return Math.max(0, sentAt + COOLDOWN_MS - now);
  } catch {
    return 0;
  }
}

/**
 * Envia o link de confirmação. Usa o link de acesso por e-mail (signInWithOtp, sem criar conta):
 * auth.resend({type:"signup"}) não serve aqui porque o Supabase já considera a conta confirmada.
 */
export async function sendVerificationEmail(email: string) {
  if (cooldownLeft() > 0) throw new Error("Aguarde um minuto para reenviar.");
  const emailRedirectTo = `${window.location.origin}/app?email=verificado`;
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo } });
  if (error) throw error;
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    /* sem armazenamento local */
  }
}
