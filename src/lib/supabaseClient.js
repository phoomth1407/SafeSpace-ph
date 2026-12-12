import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://nvvttqbqhmwpxzfrjixe.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_lk2HKh-JV_UVaFl9MnFgPg_FDDe7ic4";

// Recovery links use the URL fragment, which is also where HashRouter reads routes.
// Keep the temporary session separate from any account already open on this device.
const isRecovery = typeof window !== "undefined" &&
  new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";

let recoveryClient = isRecovery ? createClient(supabaseUrl, supabaseKey, {
  auth: {
    storageKey: "safespace-recovery",
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: true,
  },
}) : null;

export async function prepareRecovery() {
  if (!recoveryClient) return;
  try {
    const { error } = await recoveryClient.auth.initialize();
    if (error || !(await recoveryClient.auth.getSession()).data.session) recoveryClient = null;
  } catch {
    recoveryClient = null;
  } finally {
    window.history.replaceState(null, "", window.location.pathname + "#/reset-password");
  }
}

export function hasRecoverySession() {
  return Boolean(recoveryClient);
}

export async function updateRecoveredPassword(password) {
  if (!recoveryClient) throw new Error("Invalid recovery session");
  const { error } = await recoveryClient.auth.updateUser({ password });
  if (error) throw error;
  recoveryClient = null;
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: !isRecovery,
  },
});
