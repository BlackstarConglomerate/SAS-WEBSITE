import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/Legal";
import { PageHeader } from "@/components/ui";
import { legal } from "@/lib/data";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <>
      <PageHeader kicker="SAS Gaming" title="Terms of use" intro={`Last updated ${legal.updated}.`} />
      <LegalPage>
        <p>
          These terms apply when you use slickandsupreme.com (the &quot;site&quot;), create an account, or enter a competition run by Slick and Supreme Gaming (&quot;SAS Gaming&quot;, &quot;we&quot;, &quot;us&quot;). SAS Gaming is run by {legal.operator}, {legal.address}. By creating an account or entering a competition you agree to these terms.
        </p>

        <h2>1. Who can use the site</h2>
        <ul>
          <li>You must be at least 16 to create an account.</li>
          <li>You must be at least 18 to pay for a team membership or receive a cash prize.</li>
          <li>One account per person. Your account is for you alone; don&apos;t share your sign-in.</li>
        </ul>

        <h2>2. Your account and gaming IDs</h2>
        <ul>
          <li>Give accurate details, including your real first name and surname and the Xbox gamertag, PSN ID or PC ID you actually play with. We don&apos;t connect to your Xbox, PlayStation or Steam account; you type these IDs in and keep them up to date.</li>
          <li>You are responsible for activity on your account. Tell us at <a href={`mailto:${legal.email}`}>{legal.email}</a> if you think someone else has used it.</li>
          <li>We can suspend or close an account that breaks these terms or the competition rules.</li>
        </ul>

        <h2>3. Teams</h2>
        <ul>
          <li>Every player belongs to one team at a time. Joining, moving or creating a team is a request that a league admin approves or rejects.</li>
          <li>Admins can refuse or reverse a team change to keep competitions fair, for example after a transfer deadline.</li>
        </ul>

        <h2>4. Competitions</h2>
        <ul>
          <li>Match rules, schedules, eligibility, tie-breaks and disputes are set out in the SAS competition rules, which form part of these terms. If the rules and these terms conflict, the rules win for anything about how matches are played.</li>
          <li>Results and stats are entered by league admins. Admins can correct a result; every correction is recorded with a reason.</li>
          <li>Competitions are decided by skill. There is no element of chance in who wins.</li>
        </ul>

        <h2>5. Membership, deposits and refunds</h2>
        <ul>
          <li>Membership is per team. For SAS Super League Season 6 a team pays a £50 season membership fee and a £50 refundable participation deposit (£100 in total). Membership gives the team access to the SAS community: organised fixtures, player rankings and stats, community events and admin support. Prices for later seasons are shown on the site before you pay.</li>
          <li>Payments are taken by Stripe. Card details go straight to Stripe and never reach our site.</li>
          <li><strong>Dropping out before the season starts:</strong> we refund the membership fee and the deposit in full.</li>
          <li><strong>Dropping out after the season starts:</strong> no refund of the membership fee or the deposit.</li>
          <li><strong>Participation deposit:</strong> refunded once your team completes all of its regular season fixtures and follows the community rules. If your team does not complete all of its regular season games, the deposit is kept.</li>
          <li>Refunds go back to the card used to pay. They usually arrive within 5 to 10 working days.</li>
          <li>If a team is removed for breaking the rules, it is treated as dropping out after the season starts.</li>
        </ul>

        <h2>6. Prizes</h2>
        <ul>
          <li>Prizes for each competition are listed on the site before memberships open. Prizes are funded by SAS Gaming and its sponsors, separately from membership fees.</li>
          <li>Prizes are paid to the team captain or the player named by the team, by bank transfer within 30 days of the competition ending, once any dispute is settled.</li>
          <li>We may withhold a prize while we investigate cheating, a breach of the rules or a payment dispute.</li>
          <li>If too few teams enter, we may change or cancel a competition. If we cancel a season before it starts, every member team gets a full refund.</li>
        </ul>

        <h2>7. Behaviour</h2>
        <p>Don&apos;t cheat, use exploits or mods, share an account, threaten or abuse other players, or post anything unlawful or hateful. We can remove results, disqualify teams and close accounts for this.</p>

        <h2>8. Not affiliated with EA</h2>
        <p>SAS Gaming is an independent league. It is not affiliated with, endorsed by or sponsored by Electronic Arts, EA SPORTS FC, Microsoft, Sony or Valve. You must follow the terms of the game and platform you play on.</p>

        <h2>9. Our liability</h2>
        <ul>
          <li>We run the site and competitions with reasonable care and skill, but we can&apos;t promise the site will always be available or error-free.</li>
          <li>We aren&apos;t responsible for problems with the game, your console, your internet connection, or EA&apos;s servers.</li>
          <li>Nothing in these terms limits liability that can&apos;t be limited by law, including for death or personal injury caused by negligence, or for fraud. Your rights as a consumer under UK law are not affected.</li>
        </ul>

        <h2>10. Changes</h2>
        <p>We may update these terms. We&apos;ll post the new version here with its date, and tell players by email about any change that affects a competition they&apos;ve already paid for.</p>

        <h2>11. Law and contact</h2>
        <p>
          These terms are governed by the law of England and Wales, and the courts of England and Wales can hear any dispute. If you live in Scotland or Northern Ireland, you can also bring proceedings there. Questions or complaints: <a href={`mailto:${legal.email}`}>{legal.email}</a>. See also our <Link href="/privacy">privacy policy</Link>.
        </p>
      </LegalPage>
    </>
  );
}
