import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project-id") &&
  !supabaseAnonKey.includes("your-supabase-anon-key") &&
  (supabaseUrl.startsWith("https://") || supabaseUrl.startsWith("http://"));

// Fallback placeholder allows static build & configuration warning screens without crashing
const safeUrl = isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co";
const safeAnonKey = isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key";

export const supabase: SupabaseClient = createClient(safeUrl, safeAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
