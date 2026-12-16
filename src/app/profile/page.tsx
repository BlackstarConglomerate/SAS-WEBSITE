import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileView from "@/components/ProfileView";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<p className="py-20 text-center text-white/60">Loading your profile…</p>}>
        <ProfileView />
      </Suspense>
    </div>
  );
}
