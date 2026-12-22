import type { Session, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { readOrigin } from "@/lib/attribution";
import { trackRegistrationOnce } from "@/lib/track";
import { supabase } from "./supabase";

export type AuthState = {
  status: "loading" | "authenticated" | "anonymous";
  session: Session | null;
  user: User | null;
  recovery: boolean;
};

const serverSnapshot: AuthState = { status: "loading", session: null, user: null, recovery: false };
let state = serverSnapshot;
let initialized = false;
const listeners = new Set<() => void>();

function publish(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function fromSession(session: Session | null, recovery = false): AuthState {
  return session
    ? { status: "authenticated", session, user: session.user, recovery }
    : { status: "anonymous", session: null, user: null, recovery: false };
}

export function initializeAuth() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  void supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      publish(fromSession(null));
      return;
    }
    publish(fromSession(data.session));
  });

  supabase.auth.onAuthStateChange((event, session) => {
    // Cadastro que exigiu confirmação por e-mail: conta como concluído quando a pessoa confirma e entra.
    if (session && event === "SIGNED_IN" && pendingRegistration() === session.user.id) {
      clearPendingRegistration();
      trackRegistrationOnce(session.user.id);
    }
    // Google: a conta nasce no 1º login. trackRegistrationOnce usa a mesma chave do cadastro por e-mail, então nunca duplica.
    if (session && event === "SIGNED_IN" && isFreshGoogleUser(session.user)) {
      trackRegistrationOnce(session.user.id);
      saveGoogleOrigin(session.user);
    }
    publish(fromSession(session, event === "PASSWORD_RECOVERY"));
  });
}

export function useAuth(): AuthState {
  initializeAuth();
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => serverSnapshot,
  );
}

function isFreshGoogleUser(user: { app_metadata?: { provider?: string }; created_at?: string; last_sign_in_at?: string }) {
  if (user.app_metadata?.provider !== "google" || !user.created_at || !user.last_sign_in_at) return false;
  // 1º login = conta criada há poucos minutos; logins antigos não contam como cadastro.
  return Date.parse(user.last_sign_in_at) - Date.parse(user.created_at) < 5 * 60_000;
}

/** Google não aceita metadados no login: grava a origem (first-touch) uma vez, logo após o 1º acesso. */
function saveGoogleOrigin(user: User) {
  const origem = readOrigin();
  if (!origem || user.user_metadata?.["origem"]) return;
  // Fora do callback do onAuthStateChange, para não travar a sessão do supabase-js.
  setTimeout(() => {
    void supabase.auth.updateUser({ data: { origem } }).catch(() => {
      /* origem é só informativa: nunca atrapalha o login */
    });
  }, 0);
}

const PENDING_KEY = "contacarro:cadastro-pendente";

function pendingRegistration() {
  try {
    return localStorage.getItem(PENDING_KEY);
  } catch {
    return null;
  }
}

function clearPendingRegistration() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* sem armazenamento local */
  }
}

const EMAIL_KEY = "contacarro:ultimo-email";

export function rememberEmail(email: string) {
  try {
    localStorage.setItem(EMAIL_KEY, email);
  } catch {
    /* sem armazenamento local */
  }
}

export function recallEmail() {
  try {
    return localStorage.getItem(EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

export const authActions = {
  async signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    rememberEmail(email);
  },

  async signInWithGoogle() {
    const redirectTo = `${window.location.origin}/entrar`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) throw error;
  },

  async signUp(name: string, email: string, password: string) {
    const emailRedirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/entrar?confirmado=true`;
    const origem = readOrigin();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, ...(origem ? { origem } : {}) }, emailRedirectTo },
    });
    if (error) throw error;
    rememberEmail(email);
    if (data.session && data.user) trackRegistrationOnce(data.user.id);
    else if (data.user) {
      try {
        localStorage.setItem(PENDING_KEY, data.user.id);
      } catch {
        /* sem armazenamento local */
      }
    }
    return { needsEmailConfirmation: !data.session };
  },

  async resetPassword(email: string) {
    const redirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/entrar?recuperar=true`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  },

  async updatePassword(password: string) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
};
