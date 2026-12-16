"use client";

import Link from "next/link";
import { Field, PreviewNotice, inputClass, useFakeSubmit } from "./forms";

export default function SignInForm() {
  const { sent, onSubmit, show } = useFakeSubmit();
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Email address" required>{(id) => <input id={id} type="email" name="email" autoComplete="email" required className={inputClass} />}</Field>
      <Field label="Password" required>{(id) => <input id={id} type="password" name="password" autoComplete="current-password" required className={inputClass} />}</Field>
      {sent && <PreviewNotice>This is a preview. Sign-in is switched on in the next build phase.</PreviewNotice>}
      <button type="submit" className="font-display w-full rounded bg-pink-500 py-3 text-lg font-bold uppercase tracking-wide hover:bg-pink-600">Sign in</button>
      <div className="relative py-2 text-center text-xs uppercase tracking-wider text-white/40">
        <span className="relative z-10 bg-navy-900 px-3">or</span>
        <span className="absolute inset-x-0 top-1/2 border-t border-white/10" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={show} className="rounded border border-white/20 py-2.5 font-semibold hover:border-white">Continue with Google</button>
        <button type="button" onClick={show} className="rounded border border-white/20 py-2.5 font-semibold hover:border-white">Continue with Discord</button>
      </div>
      <p className="text-center text-sm text-white/60">
        New to SAS? <Link href="/sign-up" className="text-pink-400 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
