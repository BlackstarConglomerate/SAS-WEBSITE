"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cleanHandle, cleanText, friendlyError, handleRules } from "@/lib/supabase/account";
import { supabase } from "@/lib/supabase/client";
import { Field, Notice, TeamPicker, buttonClass, inputClass, type TeamChoice } from "./forms";

export default function SignUpForm() {
  const router = useRouter();
  const [team, setTeam] = useState<TeamChoice>({ teamId: null, teamName: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const xbox = cleanText(f.get("xbox"));
    const psn = cleanText(f.get("psn"));
    const pc = cleanText(f.get("pc"));
    if (!xbox && !psn && !pc) {
      setError("Add at least one gaming ID: your Xbox gamertag, PSN ID or PC ID.");
      return;
    }
    if (!team.teamId && !team.teamName?.trim()) {
      setError("Pick your team, or choose \"Create a new team\" and type its name.");
      return;
    }
    const email = String(f.get("email")).trim();
    setBusy(true);
    const { data, error } = await supabase().auth.signUp({
      email,
      password: String(f.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/profile`,
        data: {
          first_name: cleanText(f.get("firstName")),
          surname: cleanText(f.get("surname")),
          xbox_gamertag: xbox,
          psn_id: psn,
          pc_id: pc,
          instagram: cleanHandle(f.get("instagram")),
          x_handle: cleanHandle(f.get("x")),
          tiktok: cleanHandle(f.get("tiktok")),
          team_id: team.teamId,
          requested_team_name: team.teamName?.trim() || null,
        },
      },
    });
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    // Supabase returns a user with no identities when the email is already registered.
    if (data.user && data.user.identities?.length === 0) return setError(friendlyError("already registered"));
    if (data.session) return router.push("/profile");
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="font-display text-3xl font-extrabold uppercase">Check your email</h2>
        <p className="text-white/75">
          We sent a confirmation link to <strong className="text-white">{sentTo}</strong>. Open it on this device to finish creating your account.
        </p>
        <p className="text-sm text-white/65">Nothing there? Check your spam folder, or wait a minute and refresh your inbox.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate={false}>
      <fieldset className="space-y-4">
        <legend className="font-display mb-2 text-xl font-bold uppercase">Your details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" required>{(id) => <input id={id} name="firstName" autoComplete="given-name" required maxLength={40} className={inputClass} />}</Field>
          <Field label="Surname" required>{(id) => <input id={id} name="surname" autoComplete="family-name" required maxLength={40} className={inputClass} />}</Field>
        </div>
        <Field label="Email address" required>{(id) => <input id={id} type="email" name="email" autoComplete="email" required className={inputClass} />}</Field>
        <Field label="Password" hint="At least 10 characters." required>{(id) => <input id={id} type="password" name="password" autoComplete="new-password" minLength={10} required className={inputClass} />}</Field>
        <p className="text-xs text-white/65">Your name and email are private. Other players only see your gaming ID and team.</p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Gaming IDs <span className="text-pink-400" aria-hidden>*</span></legend>
        <p className="text-sm text-white/60">Enter the ID you play EAFC 27 with. You don&apos;t sign in to your console or PC account. Add at least one.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Xbox gamertag">{(id) => <input id={id} name="xbox" maxLength={40} className={inputClass} />}</Field>
          <Field label="PSN ID">{(id) => <input id={id} name="psn" maxLength={40} className={inputClass} />}</Field>
          <Field label="PC ID (EA / Steam)">{(id) => <input id={id} name="pc" maxLength={40} className={inputClass} />}</Field>
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Your team <span className="text-pink-400" aria-hidden>*</span></legend>
        <p className="text-sm text-white/60">Pick the team you play for, or create a new one. An admin confirms it, and team changes later also need admin approval.</p>
        <TeamPicker value={team} onChange={setTeam} newTeamExtra={<p className="text-xs text-white/65">You can add your team logo from your profile once your account is set up.</p>} />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Social accounts <span className="text-sm font-normal normal-case text-white/65">(optional)</span></legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Instagram" hint={handleRules.instagram.hint}>{(id) => <input id={id} name="instagram" placeholder="@" pattern={`@?${handleRules.instagram.pattern}`} className={inputClass} />}</Field>
          <Field label="X / Twitter" hint={handleRules.x_handle.hint}>{(id) => <input id={id} name="x" placeholder="@" pattern={`@?${handleRules.x_handle.pattern}`} className={inputClass} />}</Field>
          <Field label="TikTok" hint={handleRules.tiktok.hint}>{(id) => <input id={id} name="tiktok" placeholder="@" pattern={`@?${handleRules.tiktok.pattern}`} className={inputClass} />}</Field>
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-sm text-white/80">
        <input type="checkbox" required className="mt-1 accent-pink-500" />
        I agree to the league rules and privacy policy.
      </label>

      {error && <Notice tone="error">{error}</Notice>}

      <p className="text-sm text-white/70">
        By creating an account you agree to our <Link href="/terms" className="text-pink-400 underline">terms of use</Link> and confirm you&apos;re 16 or over. See how we use your data in our <Link href="/privacy" className="text-pink-400 underline">privacy policy</Link>.
      </p>
      <button type="submit" disabled={busy} className={`${buttonClass} w-full text-lg`}>
        {busy ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-white/60">
        Already registered? <Link href="/sign-in" className="text-pink-400 underline">Sign in</Link>
      </p>
    </form>
  );
}
