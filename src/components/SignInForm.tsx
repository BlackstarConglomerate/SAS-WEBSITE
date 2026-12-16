"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { friendlyError } from "@/lib/supabase/account";
import { supabase } from "@/lib/supabase/client";
import { Field, Notice, buttonClass, inputClass } from "./forms";

export default function SignInForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: String(f.get("password")) });
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && /^\/[a-z-]*$/.test(next) ? next : "/profile");
  }

  async function forgot() {
    setError(null);
    if (!email.trim()) return setError("Type your email address first, then choose \"Forgot password\".");
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/profile?reset=1` });
    if (error) return setError(friendlyError(error.message));
    setInfo("If that email has an account, a password reset link is on its way.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Email address" required>
        {(id) => <input id={id} type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />}
      </Field>
      <Field label="Password" required>{(id) => <input id={id} type="password" name="password" autoComplete="current-password" required className={inputClass} />}</Field>
      <button type="button" onClick={forgot} className="text-sm text-pink-400 hover:underline">Forgot password?</button>
      {error && <Notice tone="error">{error}</Notice>}
      {info && <Notice tone="success">{info}</Notice>}
      <button type="submit" disabled={busy} className={`${buttonClass} w-full text-lg`}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-sm text-white/60">
        New to SAS? <Link href="/sign-up" className="text-pink-400 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
