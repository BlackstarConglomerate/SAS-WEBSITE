"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export const sb = () => supabase();

export const input =
  "w-full rounded border border-white/15 bg-navy-950 px-2.5 py-2 text-sm text-white placeholder:text-white/55 focus:border-pink-500 focus:outline-none disabled:opacity-60";
export const btn =
  "font-display inline-flex items-center justify-center rounded bg-pink-600 px-3.5 py-2 text-sm font-bold uppercase tracking-wide hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost =
  "font-display inline-flex items-center justify-center rounded border border-white/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white/80 hover:border-white hover:text-white disabled:opacity-50";
export const btnDanger =
  "font-display inline-flex items-center justify-center rounded border border-rose-400/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-rose-300 hover:bg-rose-400/10 disabled:opacity-50";

export type Team = { id: string; name: string; short_name: string | null; logo_url: string | null; status: string; slug: string; manager_id: string | null };
export type Season = { id: string; name: string; game: string; is_current: boolean; points_win: number; points_draw: number; points_loss: number };
export type Division = { id: string; season_id: string; name: string; sort_order: number; playoff_places: number };

/** Load data on mount and whenever `load` changes; returns [data, error, reload]. */
export function useData<T>(load: () => PromiseLike<{ data: T | null; error: { message: string } | null }>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => {
    load().then(({ data, error }) => {
      setData(data);
      setError(error?.message ?? null);
    });
  }, [load]);
  useEffect(() => {
    reload();
  }, [reload]);
  return [data, error, reload] as const;
}

/** Runs a write, shows its outcome, then refreshes. */
export function useAction(onDone?: () => void) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>, success: string) => {
    setBusy(true);
    setMsg(null);
    const { error } = await fn();
    setBusy(false);
    if (error) setMsg({ tone: "error", text: niceError(error.message) });
    else {
      setMsg({ tone: "success", text: success });
      onDone?.();
    }
    return !error;
  };
  return { busy, msg, run, clear: () => setMsg(null) };
}

export function niceError(m: string) {
  if (/duplicate key/i.test(m) && /slug|name/i.test(m)) return "That name is already used.";
  if (/duplicate key/i.test(m)) return "That already exists.";
  if (/row-level security|permission denied/i.test(m)) return "Your account doesn't have admin access for this.";
  if (/check constraint/i.test(m)) return "One of the values isn't allowed. Check scores, dates and that a team isn't playing itself.";
  if (/foreign key/i.test(m)) return "This is still used elsewhere (for example by fixtures or stats), so it can't be removed.";
  return m;
}

export function Msg({ msg }: { msg: { tone: "error" | "success"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p role={msg.tone === "error" ? "alert" : "status"} className={`rounded border px-3 py-2 text-sm ${msg.tone === "error" ? "border-rose-400/40 bg-rose-400/10 text-rose-200" : "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"}`}>
      {msg.text}
    </p>
  );
}

export function Panel({ title, intro, actions, children }: { title: string; intro?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-white/10 bg-navy-900 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide">{title}</h2>
          {intro && <p className="mt-0.5 text-sm text-white/55">{intro}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function L({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block text-xs font-semibold uppercase tracking-wider text-white/60 ${className}`}>
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function Search({ value, onChange, placeholder = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${input} max-w-xs`} />;
}

/**
 * In-page confirmation. The browser's own confirm box is blocked in some embedded browsers,
 * which made buttons look dead, so the dashboard shows its own dialog instead.
 */
type ConfirmRequest = { text: string; resolve: (ok: boolean) => void };
let openConfirm: ((r: ConfirmRequest) => void) | null = null;
export const confirmAction = (text: string) =>
  new Promise<boolean>((resolve) => (openConfirm ? openConfirm({ text, resolve }) : resolve(window.confirm(text))));

export function ConfirmHost() {
  const [req, setReq] = useState<ConfirmRequest | null>(null);
  useEffect(() => {
    openConfirm = (r) => setReq(r);
    return () => {
      openConfirm = null;
    };
  }, []);
  if (!req) return null;
  const answer = (ok: boolean) => {
    req.resolve(ok);
    setReq(null);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => answer(false)}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-text" className="w-full max-w-md rounded-lg border border-white/15 bg-navy-900 p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <p id="confirm-text" className="text-white/90">{req.text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button autoFocus className={btnGhost} onClick={() => answer(false)}>Cancel</button>
          <button className={btn} onClick={() => answer(true)}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

export const matches = (q: string, ...fields: (string | null | undefined)[]) => {
  const s = q.trim().toLowerCase();
  return !s || fields.some((f) => f?.toLowerCase().includes(s));
};

/** datetime-local value (browser's own time zone) ↔ ISO. */
export const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const fromLocalInput = (v: string) => new Date(v).toISOString();

export const ukDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

export function TeamSelect({ teams, value, onChange, label, exclude }: { teams: Team[]; value: string; onChange: (v: string) => void; label: string; exclude?: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={input} required>
      <option value="">{label}…</option>
      {teams.filter((t) => t.status === "active" && t.id !== exclude).map((t) => (
        <option key={t.id} value={t.id}>{t.name}</option>
      ))}
    </select>
  );
}

export function useTeams() {
  const load = useCallback(() => sb().from("teams").select("id, name, short_name, logo_url, status, slug, manager_id").order("name"), []);
  return useData<Team[]>(load);
}

export function useSeasons() {
  const load = useCallback(() => sb().from("seasons").select("*").order("created_at", { ascending: false }), []);
  return useData<Season[]>(load);
}

export function useDivisions(seasonId: string | null) {
  const load = useCallback(
    () => sb().from("divisions").select("*").eq("season_id", seasonId ?? "00000000-0000-0000-0000-000000000000").order("sort_order").order("name"),
    [seasonId],
  );
  return useData<Division[]>(load);
}

export function SeasonSelect({ seasons, value, onChange }: { seasons: Season[]; value: string; onChange: (v: string) => void }) {
  return (
    <select aria-label="Season" value={value} onChange={(e) => onChange(e.target.value)} className={`${input} w-auto`}>
      {seasons.map((s) => (
        <option key={s.id} value={s.id}>{s.name}{s.is_current ? " (current)" : ""}</option>
      ))}
    </select>
  );
}
