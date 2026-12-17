"use client";

import { supabase } from "./client";

export type DbTeam = { id: string; name: string; slug: string; short_name: string | null; logo_url: string | null };

export type Profile = {
  id: string;
  first_name: string;
  surname: string;
  display_name: string;
  xbox_gamertag: string | null;
  psn_id: string | null;
  pc_id: string | null;
  instagram: string | null;
  x_handle: string | null;
  tiktok: string | null;
  role: "player" | "admin";
};

export type TeamRequest = {
  id: string;
  team_id: string | null;
  requested_team_name: string | null;
  kind: "join" | "transfer";
  status: "pending" | "approved" | "rejected" | "withdrawn";
  review_note: string | null;
  logo_path: string | null;
  created_at: string;
};

/** Teams players can pick, managed by admins. */
export async function fetchTeams(): Promise<DbTeam[]> {
  const { data, error } = await supabase()
    .from("teams")
    .select("id, name, slug, short_name, logo_url")
    .eq("status", "active")
    .order("name");
  if (error) throw error;
  return data ?? [];
}

/** Strip a leading @ and spaces from a social handle. Empty becomes null. */
export function cleanHandle(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim().replace(/^@+/, "");
  return s === "" ? null : s;
}

export function cleanText(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

export const handleRules = {
  instagram: { pattern: "[A-Za-z0-9._]{1,30}", hint: "Letters, numbers, dots and underscores." },
  x_handle: { pattern: "[A-Za-z0-9_]{1,15}", hint: "Up to 15 letters, numbers or underscores." },
  tiktok: { pattern: "[A-Za-z0-9._]{2,24}", hint: "2 to 24 letters, numbers, dots or underscores." },
};

/** Turn database and auth errors into plain sentences. */
export function friendlyError(message: string) {
  if (/already registered|already been registered/i.test(message)) return "An account with this email already exists. Try signing in.";
  if (/invalid login credentials/i.test(message)) return "That email and password don't match an account.";
  if (/email not confirmed/i.test(message)) return "Confirm your email first. Check your inbox for the link we sent.";
  if (/rate limit/i.test(message)) return "Too many emails were sent recently. Wait a few minutes and try again.";
  if (/password/i.test(message) && /least/i.test(message)) return "Your password is too short.";
  if (/check constraint/i.test(message)) return "One of the values isn't in the right format.";
  return message;
}
