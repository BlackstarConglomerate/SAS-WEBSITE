"use client";

import Link from "next/link";
import { Field, PreviewNotice, TeamPicker, inputClass, useFakeSubmit } from "./forms";

export default function SignUpForm() {
  const { sent, onSubmit } = useFakeSubmit();
  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="font-display mb-2 text-xl font-bold uppercase">Your details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" required>{(id) => <input id={id} name="firstName" autoComplete="given-name" required className={inputClass} />}</Field>
          <Field label="Surname" required>{(id) => <input id={id} name="surname" autoComplete="family-name" required className={inputClass} />}</Field>
        </div>
        <Field label="Email address" required>{(id) => <input id={id} type="email" name="email" autoComplete="email" required className={inputClass} />}</Field>
        <Field label="Password" hint="At least 10 characters." required>{(id) => <input id={id} type="password" name="password" autoComplete="new-password" minLength={10} required className={inputClass} />}</Field>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Gaming IDs</legend>
        <p className="text-sm text-white/60">Enter the ID you play EAFC 27 with. You don&apos;t sign in to your console or PC account. Add at least one.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Xbox gamertag">{(id) => <input id={id} name="xbox" className={inputClass} />}</Field>
          <Field label="PSN ID">{(id) => <input id={id} name="psn" className={inputClass} />}</Field>
          <Field label="PC ID (EA / Steam)">{(id) => <input id={id} name="pc" className={inputClass} />}</Field>
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Your team <span className="text-pink-400" aria-hidden>*</span></legend>
        <p className="text-sm text-white/60">Pick the team you play for. Team changes later need admin approval.</p>
        <TeamPicker />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display mb-1 text-xl font-bold uppercase">Social accounts <span className="text-sm font-normal normal-case text-white/50">(optional)</span></legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Instagram">{(id) => <input id={id} name="instagram" placeholder="@" className={inputClass} />}</Field>
          <Field label="X / Twitter">{(id) => <input id={id} name="x" placeholder="@" className={inputClass} />}</Field>
          <Field label="TikTok">{(id) => <input id={id} name="tiktok" placeholder="@" className={inputClass} />}</Field>
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-sm text-white/80">
        <input type="checkbox" required className="mt-1 accent-pink-500" />
        I agree to the league rules and privacy policy.
      </label>

      {sent && <PreviewNotice>This is a preview. Account creation is switched on in the next build phase, so nothing was saved.</PreviewNotice>}

      <button type="submit" className="font-display w-full rounded bg-pink-500 py-3 text-lg font-bold uppercase tracking-wide hover:bg-pink-600">
        Create account
      </button>
      <p className="text-center text-sm text-white/60">
        Already registered? <Link href="/sign-in" className="text-pink-400 hover:underline">Sign in</Link>
      </p>
    </form>
  );
}
