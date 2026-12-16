"use client";

import { useId, useMemo, useState } from "react";
import { teams } from "@/lib/data";
import { TeamBadge } from "./ui";

export const inputClass =
  "w-full rounded border border-white/15 bg-navy-950 px-3 py-2.5 text-white placeholder:text-white/35 focus:border-pink-500 focus:outline-none";

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: (id: string) => React.ReactNode; required?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label} {required && <span className="text-pink-400" aria-hidden>*</span>}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-white/50">{hint}</p>}
    </div>
  );
}

export function PreviewNotice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="rounded border border-gold-400/40 bg-gold-400/10 px-4 py-3 text-sm text-gold-400">
      {children}
    </div>
  );
}

/** Searchable team picker with a "my team isn't listed" request path. */
export function TeamPicker({ name = "team" }: { name?: string }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const listId = useId();
  const filtered = useMemo(
    () => teams.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  if (requesting) {
    return (
      <div className="space-y-3 rounded border border-white/10 bg-navy-950/50 p-4">
        <Field label="Your team's name" hint="An admin will review your team. Your account stays pending until it's approved." required>
          {(id) => <input id={id} name="requestedTeam" required className={inputClass} placeholder="e.g. Northside FC" />}
        </Field>
        <button type="button" onClick={() => setRequesting(false)} className="text-sm text-pink-400 hover:underline">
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
      <input
        name={name}
        value={selected ?? ""}
        onChange={() => {}}
        required
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        ref={(el) => el?.setCustomValidity(selected ? "" : "Pick your team, or choose \"My team isn't listed\".")}
      />
      <ul id={listId} role="listbox" aria-label="Teams" className="max-h-56 overflow-y-auto rounded border border-white/10 bg-navy-950">
        {filtered.map((t) => (
          <li key={t.id} role="option" aria-selected={selected === t.id}>
            <button
              type="button"
              onClick={() => setSelected(t.id)}
              aria-pressed={selected === t.id}
              className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/5 ${selected === t.id ? "bg-pink-500/15 text-pink-300" : ""}`}
            >
              <TeamBadge id={t.id} size={24} />
              {t.name}
              {selected === t.id && <span className="ml-auto text-xs font-bold uppercase">Selected</span>}
            </button>
          </li>
        ))}
        {filtered.length === 0 && <li className="px-3 py-3 text-sm text-white/50">No teams match &ldquo;{query}&rdquo;.</li>}
      </ul>
      <button type="button" onClick={() => setRequesting(true)} className="text-sm text-pink-400 hover:underline">
        My team isn&apos;t listed
      </button>
    </div>
  );
}

export function useFakeSubmit() {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };
  return { sent, onSubmit, show: () => setSent(true) };
}
