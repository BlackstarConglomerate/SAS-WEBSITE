"use client";

import Image from "next/image";
import Link from "next/link";
import { playerHref } from "@/lib/links";
import { useMemo, useState } from "react";
import type { LivePlayer } from "@/lib/live";
import { TeamLabel } from "./live";

const sorts = [
  { key: "points", label: "Points" },
  { key: "goals", label: "Goals" },
  { key: "assists", label: "Assists" },
  { key: "avg_rating", label: "Rating" },
  { key: "clean_sheets", label: "Clean sheets" },
  { key: "motm", label: "MOTM" },
] as const;

type SortKey = (typeof sorts)[number]["key"];
type Row = LivePlayer & { image: string | null };

const val = (p: Row, k: SortKey) => Number(p[k] ?? 0);

export default function LeaderboardTable({ players: all, competitions = [] }: { players: Row[]; competitions?: { name: string; players: Row[] }[] }) {
  const [sort, setSort] = useState<SortKey>("points");
  const [competition, setCompetition] = useState("");
  const players = useMemo(() => (competition ? competitions.find((c) => c.name === competition)?.players ?? [] : all), [competition, competitions, all]);
  const sorted = useMemo(
    () => [...players].sort((a, b) => val(b, sort) - val(a, sort) || val(b, "avg_rating") - val(a, "avg_rating") || a.player_name.localeCompare(b.player_name)),
    [players, sort],
  );
  const top = sorted.slice(0, 3);

  return (
    <div>
      {competitions.length > 0 && (
        <label className="mb-4 flex flex-wrap items-center gap-2 text-sm text-white/70">
          Competition
          <select value={competition} onChange={(e) => setCompetition(e.target.value)} className="rounded border border-white/15 bg-navy-950 px-3 py-2 text-white focus:border-pink-500 focus:outline-none">
            <option value="">All competitions</option>
            {competitions.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </label>
      )}
      <div role="tablist" aria-label="Rank players by" className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {sorts.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={sort === s.key}
            onClick={() => setSort(s.key)}
            className={`font-display shrink-0 rounded px-4 py-2 text-sm font-bold uppercase tracking-wide ${sort === s.key ? "bg-pink-600 text-white" : "bg-navy-800 text-white/70 hover:text-white"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <ol className="mb-8 grid gap-4 sm:grid-cols-3">
        {top.map((p, i) => (
          <li key={p.id} className={`relative overflow-hidden rounded-lg border bg-navy-900 ${i === 0 ? "border-pink-500" : "border-white/10"}`}>
            <div className="relative aspect-[4/3] bg-navy-800">
              {p.image ? (
                <Image src={p.image} alt={p.player_name} fill sizes="400px" className="object-cover object-top" />
              ) : (
                <div className="font-display flex h-full items-center justify-center text-6xl font-extrabold text-white/10">{p.player_name.slice(0, 2).toUpperCase()}</div>
              )}
              <span className="font-display absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-pink-600 text-lg font-extrabold">{i + 1}</span>
            </div>
            <div className="flex items-end justify-between gap-3 p-4">
              <div className="min-w-0">
                <Link href={playerHref(p.player_name)} className="font-display block truncate text-2xl font-extrabold uppercase leading-none hover:text-pink-400">{p.player_name}</Link>
                <div className="mt-2 text-sm text-white/70"><TeamLabel team={p.team} size={20} /></div>
              </div>
              <p className="font-display text-4xl font-extrabold text-pink-400">{p[sort] ?? "-"}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Player leaderboard sorted by {sorts.find((s) => s.key === sort)?.label}</caption>
          <thead>
            <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
              <th scope="col" className="w-12 px-3 py-2.5 text-center">#</th>
              <th scope="col" className="px-2 py-2.5">Player</th>
              <th scope="col" className="px-2 py-2.5">Team</th>
              <th scope="col" className="px-2 py-2.5 text-center">Pos</th>
              <th scope="col" className="px-2 py-2.5 text-center">Apps</th>
              {sorts.map((s) => (
                <th key={s.key} scope="col" className={`px-2 py-2.5 text-center ${sort === s.key ? "text-pink-400" : ""}`}>{s.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => (
              <tr key={p.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                <td className="px-3 py-2.5 text-center text-white/60">{i + 1}</td>
                <td className="px-2 py-2.5 font-semibold"><Link href={playerHref(p.player_name)} className="hover:text-pink-400 hover:underline">{p.player_name}</Link></td>
                <td className="px-2 py-2.5 text-white/80"><TeamLabel team={p.team} size={22} /></td>
                <td className="px-2 py-2.5 text-center text-white/70">{p.position ?? "-"}</td>
                <td className="px-2 py-2.5 text-center text-white/70">{p.appearances}</td>
                {sorts.map((s) => (
                  <td key={s.key} className={`px-2 py-2.5 text-center ${sort === s.key ? "font-bold text-white" : "text-white/70"}`}>{p[s.key] ?? "-"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
