import type { Session, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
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

  async signUp(name: string, email: string, password: string) {
    const emailRedirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/entrar?confirmado=true`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo },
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
