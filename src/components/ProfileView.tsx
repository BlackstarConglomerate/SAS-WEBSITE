"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cleanHandle, cleanText, friendlyError, handleRules, type DbTeam, type Profile, type TeamRequest } from "@/lib/supabase/account";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/useAuth";
import { Field, Notice, TeamCrest, TeamPicker, buttonClass, inputClass, type TeamChoice } from "./forms";

type Loaded = { profile: Profile; team: DbTeam | null; request: (TeamRequest & { team: DbTeam | null }) | null };

const teamCols = "id, name, slug, short_name, logo_url";

async function fetchAccount(userId: string): Promise<Loaded> {
  const sb = supabase();
  const [p, m, r] = await Promise.all([
    sb.from("profiles").select("*").eq("id", userId).single(),
    sb.from("team_memberships").select(`team:teams(${teamCols})`).eq("user_id", userId).is("ended_at", null).maybeSingle(),
    sb.from("team_requests").select(`*, team:teams(${teamCols})`).eq("user_id", userId).in("status", ["pending", "rejected"]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (p.error) throw new Error(p.error.message);
  return {
    profile: p.data as Profile,
    team: (m.data?.team as unknown as DbTeam) ?? null,
    request: (r.data as Loaded["request"]) ?? null,
  };
}

export default function ProfileView() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [data, setData] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback((userId: string) => {
    fetchAccount(userId).then(
      (d) => setData(d),
      (e: Error) => setLoadError(e.message),
    );
  }, []);

  useEffect(() => {
    if (user) load(user.id);
  }, [user, load]);

  if (loading || (user && !data && !loadError)) {
    return <p className="py-20 text-center text-white/60">Loading your profile…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-white/10 bg-navy-900 p-8 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase">Your profile</h1>
        <p className="mt-2 text-white/70">Sign in to see your profile, gaming IDs and team.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/sign-in" className={buttonClass}>Sign in</Link>
          <Link href="/sign-up" className="font-display rounded border border-white/25 px-5 py-3 font-semibold uppercase tracking-wide hover:border-white">Sign up</Link>
        </div>
      </div>
    );
  }

  if (loadError || !data) return <Notice tone="error">Your profile couldn&apos;t be loaded: {loadError}</Notice>;

  const { profile, team, request } = data;
  const pending = request?.status === "pending" ? request : null;
  const rejected = request?.status === "rejected" ? request : null;
  const reload = () => load(user.id);

  return (
    <div className="space-y-6">
      {params.get("reset") === "1" && <NewPassword />}

      <section className="rounded-xl border border-white/10 bg-gradient-to-br from-navy-800 to-navy-900 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">Player profile</p>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-none">{profile.display_name}</h1>
            <p className="mt-2 text-white/60">{profile.first_name} {profile.surname} · {user.email}</p>
            {profile.role === "admin" && <p className="mt-2 inline-block rounded bg-gold-400/15 px-2 py-0.5 text-xs font-bold uppercase text-gold-400">Admin</p>}
          </div>
          <button
            type="button"
            onClick={async () => {
              await supabase().auth.signOut();
              router.push("/");
            }}
            className="font-display rounded border border-white/25 px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:border-white"
          >
            Sign out
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg bg-navy-950/50 p-4">
          {team ? (
            <>
              <TeamCrest team={team} size={44} />
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">Current team</p>
                <p className="font-display text-2xl font-bold uppercase">{team.name}</p>
              </div>
            </>
          ) : (
            <div>
              <p className="text-xs uppercase tracking-wider text-white/50">Current team</p>
              <p className="font-semibold">{pending ? "Waiting for admin approval" : "No team yet"}</p>
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailsForm profile={profile} onSaved={reload} />
        <TeamSection team={team} pending={pending} rejected={rejected} onChanged={reload} />
      </div>
    </div>
  );
}

function DetailsForm({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const f = new FormData(e.currentTarget);
    const update = {
      first_name: cleanText(f.get("first_name")),
      surname: cleanText(f.get("surname")),
      display_name: cleanText(f.get("display_name")),
      xbox_gamertag: cleanText(f.get("xbox_gamertag")),
      psn_id: cleanText(f.get("psn_id")),
      pc_id: cleanText(f.get("pc_id")),
      instagram: cleanHandle(f.get("instagram")),
      x_handle: cleanHandle(f.get("x_handle")),
      tiktok: cleanHandle(f.get("tiktok")),
    };
    if (!update.xbox_gamertag && !update.psn_id && !update.pc_id) {
      return setMsg({ tone: "error", text: "Keep at least one gaming ID." });
    }
    setBusy(true);
    const { error } = await supabase().from("profiles").update(update).eq("id", profile.id);
    setBusy(false);
    if (error) return setMsg({ tone: "error", text: friendlyError(error.message) });
    setMsg({ tone: "success", text: "Saved." });
    onSaved();
  }

  const input = (name: keyof Profile, label: string, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}, hint?: string) => (
    <Field label={label} hint={hint} required={extra.required}>
      {(id) => <input id={id} name={name} defaultValue={(profile[name] as string | null) ?? ""} className={inputClass} maxLength={40} {...extra} />}
    </Field>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-white/10 bg-navy-900 p-6">
      <h2 className="font-display text-2xl font-bold uppercase">Your details</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {input("first_name", "First name", { required: true, autoComplete: "given-name" })}
        {input("surname", "Surname", { required: true, autoComplete: "family-name" })}
      </div>
      {input("display_name", "Display name", { required: true, minLength: 2, maxLength: 32 }, "Shown on leaderboards and team lists.")}
      <h3 className="font-display pt-2 text-lg font-bold uppercase">Gaming IDs</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {input("xbox_gamertag", "Xbox gamertag")}
        {input("psn_id", "PSN ID")}
        {input("pc_id", "PC ID")}
      </div>
      <h3 className="font-display pt-2 text-lg font-bold uppercase">Social accounts</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {input("instagram", "Instagram", { pattern: `@?${handleRules.instagram.pattern}`, placeholder: "@" })}
        {input("x_handle", "X / Twitter", { pattern: `@?${handleRules.x_handle.pattern}`, placeholder: "@" })}
        {input("tiktok", "TikTok", { pattern: `@?${handleRules.tiktok.pattern}`, placeholder: "@" })}
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Saving…" : "Save changes"}</button>
    </form>
  );
}

function TeamSection({
  team,
  pending,
  rejected,
  onChanged,
}: {
  team: DbTeam | null;
  pending: (TeamRequest & { team: DbTeam | null }) | null;
  rejected: (TeamRequest & { team: DbTeam | null }) | null;
  onChanged: () => void;
}) {
  const [choice, setChoice] = useState<TeamChoice>({ teamId: null, teamName: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!choice.teamId && !choice.teamName?.trim()) return setError("Pick a team, or type the name of one that isn't listed.");
    setBusy(true);
    const { error } = await supabase().rpc("request_team", { p_team: choice.teamId, p_team_name: choice.teamName?.trim() || null, p_note: note || null });
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    setChoice({ teamId: null, teamName: null });
    setNote("");
    onChanged();
  }

  async function withdraw() {
    setBusy(true);
    const { error } = await supabase().rpc("withdraw_team_request");
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    onChanged();
  }

  const requestedName = pending?.team?.name ?? pending?.requested_team_name;

  return (
    <section className="space-y-5 rounded-xl border border-white/10 bg-navy-900 p-6">
      <h2 className="font-display text-2xl font-bold uppercase">{team ? "Request a team change" : "Your team"}</h2>

      {pending ? (
        <div className="space-y-3">
          <Notice>
            You asked to {pending.kind === "transfer" ? "transfer to" : "join"} <strong>{requestedName}</strong>
            {pending.requested_team_name && " (a new team)"}. An admin will review it.
          </Notice>
          <button type="button" onClick={withdraw} disabled={busy} className="text-sm text-pink-400 hover:underline">Withdraw this request</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {rejected && (
            <Notice tone="error">
              Your request for {rejected.team?.name ?? rejected.requested_team_name} wasn&apos;t approved.
              {rejected.review_note && <> Reason: {rejected.review_note}</>}
            </Notice>
          )}
          <p className="text-sm text-white/60">
            {team
              ? "Transfers need admin approval. You stay on your current team until it's approved."
              : "Choose the team you play for. An admin confirms it before it shows on your profile."}
          </p>
          <TeamPicker value={choice} onChange={setChoice} excludeTeamId={team?.id} />
          <Field label="Note for the admin (optional)">
            {(id) => <textarea id={id} rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />}
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Sending…" : team ? "Request transfer" : "Send team request"}</button>
        </form>
      )}
    </section>
  );
}

function NewPassword() {
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    const { error } = await supabase().auth.updateUser({ password });
    setMsg(error ? { tone: "error", text: friendlyError(error.message) } : { tone: "success", text: "Your password has been changed." });
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-pink-500/40 bg-navy-900 p-6">
      <h2 className="font-display text-2xl font-bold uppercase">Set a new password</h2>
      <Field label="New password" hint="At least 10 characters." required>
        {(id) => <input id={id} name="password" type="password" minLength={10} required autoComplete="new-password" className={inputClass} />}
      </Field>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <button type="submit" className={buttonClass}>Save password</button>
    </form>
  );
}
