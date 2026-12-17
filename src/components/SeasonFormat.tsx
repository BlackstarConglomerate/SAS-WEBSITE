import Link from "next/link";
import { superLeague } from "@/lib/data";
import { SectionHeading } from "./ui";

export function CompetitionCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {superLeague.competitions.map((c) => (
        <Link key={c.name} href={c.href} className="group rounded-lg border border-white/10 bg-gradient-to-br from-navy-800 to-navy-900 p-5 hover:border-pink-500/60">
          <h3 className="font-display text-xl font-bold uppercase">{c.name}</h3>
          <p className="mt-1 text-sm text-white/70">{c.text}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold-400">{c.prizes.join(" · ")}</p>
        </Link>
      ))}
    </div>
  );
}

export function SeasonFormat({ cta = true }: { cta?: boolean }) {
  const s = superLeague;
  return (
    <section id="format">
      <SectionHeading title={`${s.name} · ${s.season}`} />
      <CompetitionCards />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-navy-900 p-5">
          <h3 className="font-display text-lg font-bold uppercase">Team membership</h3>
          <p className="font-display mt-1 text-3xl font-extrabold text-pink-400">£{s.entryFee + s.deposit} <span className="text-base font-semibold text-white/60">per team</span></p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/75">
            {s.rules.map((r) => <li key={r}>{r}</li>)}
            <li>Membership includes: {s.membershipBenefits.join("; ").toLowerCase()}.</li>
            <li>Register by {s.registrationDeadline}. The season starts {s.startDate}.</li>
          </ul>
          <Link href="/rules" className="mt-3 inline-block text-sm text-pink-400 underline">Read the full competition rules</Link>
          {cta && <Link href="/enter" className="font-display mt-4 block w-fit rounded bg-pink-600 px-5 py-2.5 font-bold uppercase tracking-wide hover:bg-pink-700">Get team membership</Link>}
        </div>
        <div className="rounded-lg border border-white/10 bg-navy-900 p-5">
          <h3 className="font-display text-lg font-bold uppercase">Prizes</h3>
          <ul className="mt-2 divide-y divide-white/5 text-sm">
            {s.competitions.flatMap((c) => c.prizes.filter((p) => p.includes("£")).map((p) => (
              <li key={c.name + p} className="flex justify-between py-1.5"><span className="text-white/70">{c.name}</span><span className="font-semibold">{p}</span></li>
            )))}
            {s.awards.map((a) => <li key={a} className="flex justify-between py-1.5"><span className="text-white/70">Season awards</span><span className="font-semibold">{a}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-white/65">{s.order} {s.prizeFunding}</p>
        </div>
      </div>
    </section>
  );
}
