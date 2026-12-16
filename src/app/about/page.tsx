import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { PageHeader, SectionHeading } from "@/components/ui";
import { site } from "@/lib/data";

export const metadata: Metadata = { title: "About us & contact" };

const values = [
  ["Compete fairly", "Clear rules, verified results and admins who answer to the community."],
  ["Play for the badge", "Every player registers to a team. Clubs come first."],
  ["Celebrate the best", "Trophies, awards and a Wall of Honours that remembers every season."],
];

// Placeholders until SAS Gaming confirms its details.
const contact = {
  email: "To be confirmed",
  address: "Registered mailing address to be confirmed",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader kicker={site.name} title="About us">
        <Link href="/" className="font-display mt-5 inline-block rounded border border-white/25 px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:border-white">← Home</Link>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-10">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title="Who we are" />
            <p className="text-lg text-white/85">
              Slick and Supreme Gaming is a competitive gaming and entertainment community for Xbox, PlayStation 5 and PC players.
              We run EA SPORTS FC Clubs leagues, cups and playoffs, and we&apos;ve crowned champions across five seasons.
            </p>
            <p className="mt-4 text-white/70">
              Season 6 moves the league to EA SPORTS FC 27, with more game categories to follow.
            </p>
          </div>
          <Image src="/images/brand/sas-logo.webp" alt={site.name} width={2048} height={1300} sizes="(min-width: 1024px) 600px, 100vw" className="h-auto w-full rounded-xl border border-white/10" />
        </section>

        <section>
          <SectionHeading title="Our values" />
          <div className="grid gap-4 md:grid-cols-3">
            {values.map(([t, d]) => (
              <div key={t} className="rounded-lg border border-white/10 bg-navy-900 p-5">
                <h3 className="font-display text-xl font-bold uppercase text-pink-400">{t}</h3>
                <p className="mt-2 text-sm text-white/75">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading title="History" />
          <ol className="grid gap-4 sm:grid-cols-5">
            {["Reality", "RxD", "Carnivores", "Mortifera", "Reform X"].map((champ, i) => (
              <li key={champ} className="rounded-lg border border-white/10 bg-navy-900 p-4">
                <p className="font-display text-sm font-bold uppercase tracking-wider text-gold-400">Season {i + 1}</p>
                <p className="font-display text-xl font-bold uppercase">{champ}</p>
                <p className="text-xs text-white/65">Playoff champion</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionHeading title="Team & partners" />
          <p className="rounded-lg border border-dashed border-white/20 p-6 text-white/60">
            Staff profiles and partner logos will appear here once they&apos;re supplied.
          </p>
        </section>

        <section id="contact" className="scroll-mt-28 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeading title="Contact us" />
            <ContactForm />
          </div>
          <aside className="space-y-6 rounded-lg border border-white/10 bg-navy-900 p-6">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-pink-400">Email</h3>
              <p className="mt-1 text-white/80">{contact.email}</p>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-pink-400">Registered mailing address</h3>
              <p className="mt-1 text-white/80">{contact.address}</p>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-pink-400">Social</h3>
              <p className="mt-1 text-white/60">Social links to be confirmed.</p>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-widest text-pink-400">Support</h3>
              <p className="mt-1 text-white/80">Account, team or competition problems? Use the form and pick &ldquo;Account or team support&rdquo;.</p>
            </div>
          </aside>
        </section>
      </div>
    </>
  );
}
