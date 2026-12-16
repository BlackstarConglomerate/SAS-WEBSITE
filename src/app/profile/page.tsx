import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SampleBadge, TeamName } from "@/components/ui";
import { players } from "@/lib/data";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  const p = players[0];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-4 flex items-center gap-3">
        <SampleBadge label="Example profile" />
        <span className="text-sm text-white/50">Your own profile appears here once you sign in.</span>
      </div>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-navy-900">
        <div className="grid gap-6 p-6 sm:grid-cols-[180px_1fr] sm:p-8">
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-navy-800">
            {p.image && <Image src={p.image} alt={p.gamertag} fill sizes="180px" className="object-cover object-top" />}
          </div>
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">Player profile</p>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-none">{p.gamertag}</h1>
            <div className="mt-3 text-white/80"><TeamName id={p.team} size={28} /></div>
            <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["Apps", p.apps],
                ["Goals", p.goals],
                ["Assists", p.assists],
                ["Rating", p.rating],
              ].map(([k, v]) => (
                <div key={k} className="rounded bg-navy-800 p-3 text-center">
                  <dt className="text-xs uppercase tracking-wider text-white/50">{k}</dt>
                  <dd className="font-display text-3xl font-extrabold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-navy-900 p-6">
          <h2 className="font-display text-xl font-bold uppercase">Personal details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Name" v="First name Surname" />
            <Row k="Email" v="Shown only to you" />
          </dl>
          <h2 className="font-display mt-6 text-xl font-bold uppercase">Gaming IDs</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Xbox gamertag" v="Not added" />
            <Row k="PSN ID" v={p.gamertag} />
            <Row k="PC ID" v="Not added" />
          </dl>
          <h2 className="font-display mt-6 text-xl font-bold uppercase">Social accounts</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Instagram" v="Not added" />
            <Row k="X / Twitter" v="Not added" />
            <Row k="TikTok" v="Not added" />
          </dl>
        </section>

        <section className="rounded-xl border border-white/10 bg-navy-900 p-6">
          <h2 className="font-display text-xl font-bold uppercase">Current team</h2>
          <div className="mt-4 rounded bg-navy-800 p-4"><TeamName id={p.team} size={36} className="text-lg font-semibold" /></div>
          <h2 className="font-display mt-6 text-xl font-bold uppercase">Request a team change</h2>
          <p className="mt-2 text-sm text-white/60">Transfers need admin approval. Your current team stays on your profile until the request is approved.</p>
          <Link href="/sign-in" className="font-display mt-4 inline-block rounded bg-pink-500 px-5 py-2.5 font-bold uppercase tracking-wide hover:bg-pink-600">
            Sign in to request
          </Link>
          <h2 className="font-display mt-8 text-xl font-bold uppercase">My competitions</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li className="flex justify-between rounded bg-navy-800 px-3 py-2"><span>Premier Division</span><span className="text-emerald-400">Registered</span></li>
            <li className="flex justify-between rounded bg-navy-800 px-3 py-2"><span>SAS Cup</span><span className="text-white/50">Entry opens soon</span></li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/5 pb-2">
      <dt className="text-white/50">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
