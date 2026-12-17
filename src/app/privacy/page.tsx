import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { PageHeader } from "@/components/ui";
import { legal } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy policy" };

const collected = [
  ["First name, surname, email, password", "You, when you sign up", "To run your account and contact you about it"],
  ["Xbox gamertag, PSN ID, PC ID", "You", "So opponents and admins can find you in the game and check results"],
  ["Instagram, X and TikTok handles (optional)", "You", "To show your socials if you choose to add them"],
  ["Your team and team requests", "You and league admins", "To run competitions"],
  ["Match results and player stats", "League admins", "To publish tables and leaderboards"],
  ["Payment records (amount, date, status, refunds)", "Stripe", "To confirm entries and process refunds. We never see or store your card number"],
  ["Contact form messages (name, email, message)", "You", "To reply to you"],
  ["Admin change history", "The site", "To keep results and payments accountable"],
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader kicker="SAS Gaming" title="Privacy policy" intro={`Last updated ${legal.updated}.`} />
      <LegalPage>
        <p>
          This policy explains what personal data Slick and Supreme Gaming (&quot;SAS Gaming&quot;, &quot;we&quot;) collects through slickandsupreme.com, why, and your rights. {legal.operator}, {legal.address}, is the data controller. Contact: <a href={`mailto:${legal.email}`}>{legal.email}</a>.
        </p>

        <h2>What we collect</h2>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>Data</th><th>Where it comes from</th><th>Why</th></tr></thead>
            <tbody>{collected.map(([d, f, w]) => <tr key={d}><td>{d}</td><td>{f}</td><td>{w}</td></tr>)}</tbody>
          </table>
        </div>

        <h2>What is public</h2>
        <p>Your display name (gamertag), your team and your published stats appear on public tables and leaderboards. Your real name, email, gaming IDs and payment details are not shown publicly; only league admins can see them.</p>

        <h2>Our legal bases (UK GDPR)</h2>
        <ul>
          <li><strong>Contract:</strong> running your account, competitions, entries, refunds and prizes.</li>
          <li><strong>Consent:</strong> Google Analytics cookies, only if you accept them.</li>
          <li><strong>Legitimate interests:</strong> keeping competitions fair, preventing cheating and abuse, keeping change history, and replying to messages.</li>
          <li><strong>Legal obligation:</strong> keeping payment records for tax and accounting.</li>
        </ul>

        <h2>Who we share it with</h2>
        <p>We don&apos;t sell your data. We use these service providers, who process it on our behalf:</p>
        <ul>
          <li><strong>Supabase</strong>: database and sign-in, hosted in the EU (Ireland).</li>
          <li><strong>Vercel</strong>: hosts the website and provides cookieless visitor statistics.</li>
          <li><strong>Stripe</strong>: takes payments and refunds.</li>
          <li><strong>Google Analytics</strong>: site analytics, only if you accept analytics cookies.</li>
          <li><strong>Resend</strong>: sends account emails such as sign-up confirmation and password reset.</li>
        </ul>
        <p>Some of these providers may process data outside the UK. Where they do, they use safeguards approved under UK law, such as the UK International Data Transfer Addendum.</p>

        <h2 id="cookies">Cookies, local storage and analytics</h2>
        <ul>
          <li><strong>Sign-in (always on):</strong> your browser stores a sign-in session for this site in local storage so you stay logged in. This is strictly necessary, so we don&apos;t ask for consent.</li>
          <li><strong>Your cookie choice (always on):</strong> we remember whether you accepted or rejected analytics cookies, in local storage.</li>
          <li><strong>Vercel Web Analytics (always on):</strong> counts page views and visits without cookies and without storing anything on your device. It records the page, referring site, country, browser and device type, and doesn&apos;t identify you.</li>
          <li><strong>Google Analytics (only if you accept):</strong> sets cookies named <code>_ga</code> and <code>_ga_*</code>, kept for up to 2 years, to measure visits, pages viewed, how long people stay, and approximate location and device. We use it to improve the site and to share overall audience figures (never your personal details) with partners and advertisers. Google is a processor for us and may process data in the US under approved safeguards.</li>
          <li><strong>Google signals (part of Google Analytics, only if you accept):</strong> if you are signed in to a Google account and have turned on ad personalisation, Google may link your visit to that account to give us anonymous age, gender and interest groups for our visitors as a whole. We never see who you are. You can control this in <a href="https://myadcenter.google.com" rel="noopener">Google&apos;s My Ad Center</a>, or block Google Analytics with <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">Google&apos;s opt-out add-on</a>.</li>
          <li><strong>Stripe:</strong> sets its own cookies on its checkout page to prevent fraud.</li>
        </ul>
        <p>We don&apos;t show ads or use advertising cookies on this site. You can change your choice any time with the &quot;Cookie settings&quot; link at the bottom of every page; rejecting deletes the Google Analytics cookies.</p>

        <h2>How long we keep it</h2>
        <ul>
          <li>Account data: while your account is open. If you ask us to delete your account, we delete it within 30 days.</li>
          <li>Results and stats: kept as part of the league&apos;s history, shown under your display name. On deletion we can anonymise your name in those records.</li>
          <li>Payment records: 6 years, as required for tax and accounting.</li>
          <li>Contact messages: up to 2 years.</li>
        </ul>

        <h2>Your rights</h2>
        <p>You can ask to see, correct, delete or move your data, or object to how we use it. You can update most details yourself on your profile page. For anything else, email <a href={`mailto:${legal.email}`}>{legal.email}</a> and we&apos;ll reply within one month.</p>
        <p>If you&apos;re unhappy with how we handle your data, you can complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk" rel="noopener">ico.org.uk</a>.</p>

        <h2>Children</h2>
        <p>Accounts are for people aged 16 and over. Paid competitions and cash prizes are for people aged 18 and over.</p>

        <h2>Changes</h2>
        <p>We&apos;ll post any changes here with a new date, and email you if a change is significant.</p>
      </LegalPage>
    </>
  );
}
