import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env["VITE_SUPABASE_URL"];
const publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

if (!url || !publishableKey) {
  throw new Error("Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.");
}

/** Chegou por um link de e-mail do Supabase (confirmação, recuperação)? Lido antes de o cliente limpar a URL. */
export const arrivedFromAuthEmail =
  typeof window !== "undefined" && /(^|[#&?])(access_token|error_code|error_description)=|type=(signup|invite|magiclink|email_change)/.test(window.location.hash + window.location.search);

export const arrivedFromRecovery = typeof window !== "undefined" && /type=recovery/.test(window.location.hash + window.location.search);

export const supabase = createClient<Database>(url, publishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "contacarro:auth",
  },
});
