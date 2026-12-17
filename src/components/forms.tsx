"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useState } from "react";
import { fetchTeams, type DbTeam } from "@/lib/supabase/account";
import { acceptImages } from "@/lib/supabase/uploads";

export const inputClass =
  "w-full rounded border border-white/15 bg-navy-950 px-3 py-2.5 text-white placeholder:text-white/55 focus:border-pink-500 focus:outline-none disabled:opacity-60";

export const buttonClass =
  "font-display rounded bg-pink-600 px-5 py-3 font-bold uppercase tracking-wide hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60";

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: (id: string) => React.ReactNode; required?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label} {required && <span className="text-pink-400" aria-hidden>*</span>}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-white/65">{hint}</p>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: React.ReactNode }) {
  const c =
    tone === "error"
      ? "border-rose-400/40 bg-rose-400/10 text-rose-200"
      : tone === "success"
        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
        : "border-gold-400/40 bg-gold-400/10 text-gold-400";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded border px-4 py-3 text-sm ${c}`}>
      {children}
    </div>
  );
}

export function TeamCrest({ team, size = 24 }: { team: Pick<DbTeam, "name" | "logo_url" | "short_name">; size?: number }) {
  if (team.logo_url) {
    return <Image src={team.logo_url} alt="" width={size} height={size} className="shrink-0 rounded-full bg-black object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden className="font-display inline-flex shrink-0 items-center justify-center rounded-full bg-navy-600 text-[10px] font-bold" style={{ width: size, height: size }}>
      {team.short_name ?? team.name.slice(0, 3).toUpperCase()}
    </span>
  );
}

export type TeamChoice = { teamId: string | null; teamName: string | null };

/** Searchable team picker with a "my team isn't listed" request path. */
export function TeamPicker({ value, onChange, excludeTeamId, newTeamExtra }: { value: TeamChoice; onChange: (v: TeamChoice) => void; excludeTeamId?: string | null; newTeamExtra?: React.ReactNode }) {
  const [teams, setTeams] = useState<DbTeam[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [requesting, setRequesting] = useState(value.teamName !== null);
  const listId = useId();

  useEffect(() => {
    fetchTeams().then(setTeams).catch(() => setLoadError(true));
  }, []);

  const filtered = useMemo(
    () => (teams ?? []).filter((t) => t.id !== excludeTeamId && t.name.toLowerCase().includes(query.trim().toLowerCase())),
    [teams, query, excludeTeamId],
  );

  if (requesting) {
    return (
      <div className="space-y-3 rounded border border-white/10 bg-navy-950/50 p-4">
        <Field label="New team name" hint="Starting a new team, or yours isn't listed? Type its name. An admin approves it, then it's added and you're its first player." required>
          {(id) => (
            <input
              id={id}
              required
              minLength={2}
              maxLength={40}
              value={value.teamName ?? ""}
              onChange={(e) => onChange({ teamId: null, teamName: e.target.value })}
              className={inputClass}
              placeholder="e.g. Northside FC"
            />
          )}
        </Field>
        {newTeamExtra}
        <button
          type="button"
          onClick={() => {
            setRequesting(false);
            onChange({ teamId: null, teamName: null });
          }}
          className="text-sm text-pink-400 hover:underline"
        >
          ← Pick from the team list instead
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <input
        type="search"
        aria-label="Search teams"
        aria-controls={listId}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search teams"
        className={inputClass}
      />
      {/* Carries the browser's "required" check for the picker. */}
      <input
        value={value.teamId ?? ""}
        onChange={() => {}}
        required
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        ref={(el) => el?.setCustomValidity(value.teamId ? "" : "Pick your team, or choose \"Create a new team\".")}
      />
      <ul id={listId} aria-label="Teams" className="max-h-56 overflow-y-auto rounded border border-white/10 bg-navy-950">
        {teams === null && !loadError && <li className="px-3 py-3 text-sm text-white/65">Loading teams…</li>}
        {loadError && <li className="px-3 py-3 text-sm text-rose-300">Teams couldn&apos;t be loaded. Refresh the page to try again.</li>}
        {filtered.map((t) => {
          const selected = value.teamId === t.id;
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ teamId: t.id, teamName: null })}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/5 ${selected ? "bg-pink-500/15 text-pink-300" : ""}`}
              >
                <TeamCrest team={t} />
                {t.name}
                {selected && <span className="ml-auto text-xs font-bold uppercase">Selected</span>}
              </button>
            </li>
          );
        })}
        {teams !== null && filtered.length === 0 && <li className="px-3 py-3 text-sm text-white/65">No teams match &ldquo;{query}&rdquo;.</li>}
      </ul>
      <button
        type="button"
        onClick={() => {
          setRequesting(true);
          onChange({ teamId: null, teamName: "" });
        }}
        className="font-display rounded border border-pink-500/60 px-3 py-2 text-sm font-semibold uppercase tracking-wide text-pink-300 hover:border-pink-400 hover:text-white"
      >
        + Create a new team (or mine isn&apos;t listed)
      </button>
    </div>
  );
}

/** Picks a team logo and previews it as the round crest it will appear as. */
export function LogoPicker({ file, onChange, label = "Team logo (optional)" }: { file: File | null; onChange: (f: File | null) => void; label?: string }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  return (
    <Field label={label} hint="A square PNG, JPG or WebP works best. It shows as a circle. An admin approves it along with the team name.">
      {(id) => (
        <div className="flex items-center gap-3">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Logo preview" className="h-14 w-14 shrink-0 rounded-full bg-black object-cover" />
          ) : (
            <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-white/25 text-xs text-white/50">Logo</span>
          )}
          <input id={id} type="file" accept={acceptImages} onChange={(e) => onChange(e.target.files?.[0] ?? null)} className="block w-full text-sm text-white/70 file:mr-3 file:rounded file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-white/20" />
          {file && <button type="button" onClick={() => onChange(null)} className="shrink-0 text-sm text-pink-400 hover:underline">Remove</button>}
        </div>
      )}
    </Field>
  );
}
