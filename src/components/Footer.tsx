import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/data";
import { CookieSettingsLink } from "./CookieConsent";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-navy-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image src="/images/brand/sas-logo.png" alt={site.name} width={160} height={102} />
          <p className="mt-4 max-w-xs text-sm text-white/60">
            The competitive EA SPORTS FC 27 Clubs league for Xbox, PlayStation 5 and PC players.
          </p>
        </div>
        <FooterCol
          title="League"
          links={[
            ["/league-table", "League table"],
            ["/fixtures", "Fixtures & results"],
            ["/leaderboards", "Leaderboards"],
            ["/free-agents", "Free agents"],
            ["/past-winners", "Past winners"],
          ]}
        />
        <FooterCol
          title="SAS Gaming"
          links={[
            ["/news", "News"],
            ["/about", "About us"],
            ["/about#contact", "Contact & support"],
            ["/eafc", "EAFC 27 hub"],
            ["/rules", "Competition rules"],
            ["/terms", "Terms of use"],
            ["/privacy", "Privacy policy"],
          ]}
        />
        <FooterCol
          title="Account"
          links={[
            ["/sign-up", "Sign up"],
            ["/sign-in", "Sign in"],
            ["/profile", "My profile"],
          ]}
        />
      </div>
      <div className="border-t border-white/5">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/60">
          © 2026 {site.name}. Not affiliated with or endorsed by Electronic Arts. EA SPORTS FC is a trademark of Electronic Arts Inc. <CookieSettingsLink />
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="font-display text-sm font-bold uppercase tracking-widest text-pink-400">{title}</h2>
      <ul className="mt-4 space-y-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-white/70 hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
