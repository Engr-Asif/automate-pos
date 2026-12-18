import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && key ? createClient(supabaseUrl, key) : null;

export async function checkDatabase() {
  if (!supabaseUrl || !key) return { ok: false, detail: "Missing environment variables" };
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/health`, { headers: { apikey: key }, cache: "no-store" });
    return { ok: res.ok, detail: res.ok ? "Connected" : `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, detail: "Unreachable" };
  }
}
