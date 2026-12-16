import type { Metadata } from "next";
import SignUpForm from "@/components/SignUpForm";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-xl border border-white/10 bg-navy-900 p-6 sm:p-8">
        <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">Join the league</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">Create your player profile</h1>
        <p className="mt-1 mb-8 text-white/60">Register to enter SAS competitions and appear on the leaderboards.</p>
        <SignUpForm />
      </div>
    </div>
  );
}
