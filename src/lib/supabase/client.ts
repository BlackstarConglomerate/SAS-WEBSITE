"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The website has its own Supabase project for players and teams (separate from the SAS app).
 * The URL and publishable key are public by design; row-level security in the database protects the data.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://idzesrzrpddwmhmaenjq.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ZQkWXuJN2cxCpngPFSq2-A_2IoGbkf_";

let client: SupabaseClient | undefined;

export function supabase() {
  client ??= createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
  });
  return client;
}
