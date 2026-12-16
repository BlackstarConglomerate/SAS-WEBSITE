import type { Metadata } from "next";
import SignInForm from "@/components/SignInForm";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-white/10 bg-navy-900 p-6 sm:p-8">
        <h1 className="font-display text-4xl font-extrabold uppercase">Sign in</h1>
        <p className="mt-1 mb-6 text-white/60">Welcome back to SAS Gaming.</p>
        <SignInForm />
      </div>
    </div>
  );
}
