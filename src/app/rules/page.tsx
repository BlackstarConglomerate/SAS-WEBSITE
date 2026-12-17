import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/Legal";
import { PageHeader } from "@/components/ui";
import { superLeague } from "@/lib/data";

export const metadata: Metadata = {
  title: "Competition rules",
  description: `${superLeague.name} ${superLeague.season} rules: format, match rules, streaming and lag, transfers, prizes and membership.`,
};

const sections: { id: string; title: string; items: React.ReactNode[] }[] = [
  {
    id: "format",
    title: "League format",
    items: [
      <><strong>Teams:</strong> 8 to 24 teams.</>,
      <><strong>Match size:</strong> 6v6. A team needs at least 4 players to play.</>,
      <><strong>Fixtures:</strong> every team plays every other team once in the regular season. Admins decide who is home and away.</>,
      <><strong>Games per week:</strong> teams must play at least 5 fixtures a week, arranged around each team&apos;s availability. Failing to play games can lead to a points deduction.</>,
      <><strong>Points:</strong> 3 for a win, 1 for a draw, 0 for a loss.</>,
      <><strong>Match times:</strong> games are played between 8:30 PM and 11:30 PM UK time. Slots are picked on WhatsApp or Discord.</>,
      <><strong>Relegation:</strong> the bottom 10% are relegated, depending on demand.</>,
    ],
  },
  {
    id: "match-rules",
    title: "Match rules",
    items: [
      <><strong>Defending:</strong> a human player must control the defenders. No AI defending.</>,
      <><strong>Goalkeepers:</strong> no human-controlled goalkeepers.</>,
      <><strong>Height:</strong> maximum player height is 6ft 1.</>,
      <><strong>PlayStyles:</strong> no restrictions this season.</>,
      <><strong>Discipline:</strong> yellow cards are unlimited. A red card means a one-match suspension.</>,
      <><strong>Party chat:</strong> every player must be in the PlayStation party or Discord call, and nobody may mute their own mic or anyone else&apos;s. If a team isn&apos;t all in the party, the other team can ask for a default win. Admins make the final decision.</>,
    ],
  },
  {
    id: "home-away",
    title: "Home and away",
    items: [
      <><strong>Home team</strong> sends the match invite and gets the host advantage.</>,
      <><strong>Away team</strong> streams the match, which gives a slight game delay, just like playing away.</>,
    ],
  },
  {
    id: "playoffs",
    title: "Playoff rules",
    items: [
      <>Higher seeds play lower seeds (1st v 8th, 2nd v 7th, 3rd v 6th, 4th v 5th). The higher seed decides whether AI defending (&quot;any&quot;) is allowed in each match.</>,
      <>If a lower seed knocks out a higher seed, it takes that team&apos;s seed for the rest of the playoffs, including the choice of any or no any.</>,
      <>Semi-finals: the winner of 1v8 plays the winner of 4v5, and the winner of 2v7 plays the winner of 3v6. The losing semi-finalists play one match for 3rd place.</>,
      <>Every round before the final is best of three. No draws and no extra time: if scores are level at full time, it goes to penalties.</>,
      <>The final is best of three or first to three wins. The highest seed from the regular season chooses. No draws.</>,
      <><strong>Conference Cup:</strong> one-off knockout matches, two-legged ties with aggregate scores before the final, and a best-of-three final with no draws. The winner enters the playoffs.</>,
      <>The winner of the final is the {superLeague.season} champion and goes on the wall of honour.</>,
    ],
  },
  {
    id: "streaming",
    title: "Streaming, disputes and lag",
    items: [
      <>Selected matches are streamed on the SAS Twitch or YouTube. The away team streams; the home team sends invites.</>,
      <>Captains should try to settle disputes between themselves and must tell the admins. If they can&apos;t, admins review the stream.</>,
      <>There is a 10-minute grace period for kick-off.</>,
      <>Head-to-head results break ties in the final standings.</>,
      <><strong>Lag or disconnect before the 15th minute:</strong> restart the match.</>,
      <><strong>Lag after the 15th minute:</strong> play on until half time, then restart.</>,
      <>If lag keeps happening, match time is shortened each restart.</>,
      <>On any restart the score carries over. If it was 1-0, the restarted match starts at 1-0, with the same players on the pitch.</>,
    ],
  },
  {
    id: "stats",
    title: "Statistics",
    items: [
      <>Managers and captains collect and submit their players&apos; stats through the SAS website, Discord, WhatsApp or PlayStation party chat. Admins decide the final format and enter the stats that appear on the site.</>,
    ],
  },
  {
    id: "transfers",
    title: "Transfer market",
    items: [
      <>Transfers happen only in transfer windows: a 2-day deadline 2 weeks before the season, a 3-day mid-season window, and an end-of-season window.</>,
      <>Maximum 12 players per team.</>,
      <>Negotiated transfers: captains agree terms and submit them to the admins. Admins can cap transfers to keep the league balanced. Draft transfers start in Season 8.</>,
      <>Contracts last up to 2 months. When a contract expires, the player can move if the new team has space.</>,
      <>Loans are allowed, but a loan player can&apos;t play against their parent club.</>,
      <>Players with league history are ranked on the tier system to keep teams balanced.</>,
      <>Every two seasons players review their manager or captain. An 80% vote removes them, and the players then vote in a new one.</>,
      <>On the website, every team change is a request that an admin approves. <Link href="/profile">Request a transfer on your profile</Link>.</>,
    ],
  },
  {
    id: "eligibility",
    title: "Eligibility",
    items: [
      <>Teams must have at least 7 registered players and appoint a manager and a vice captain.</>,
      <>Players at a new team sign a contract of at least one month.</>,
      <>Teams are subject to player checks and anti-cheat. Refusing can lead to bans.</>,
      <>New teams are vetted with the tier system to keep the competition balanced.</>,
    ],
  },
  {
    id: "compliance",
    title: "Players and managers",
    items: [
      <><strong>Refusing to play</strong> can mean losing prizes or being removed from the league. Captains can be removed or banned. Players can appeal to the board.</>,
      <><strong>Not fielding players or not completing games</strong> means a points deduction and loss of the deposit.</>,
      <>Admins are available by message on Discord. Captains vote on rule changes at the end of each season.</>,
    ],
  },
];

export default function RulesPage() {
  const s = superLeague;
  return (
    <>
      <PageHeader kicker={`${s.name} · ${s.season}`} title="Competition rules" intro="Everything you need to know before you play." />
      <LegalPage>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Registration deadline", s.registrationDeadline],
            ["Season starts", s.startDate],
            ["Team membership", `£${s.entryFee} + £${s.deposit} deposit`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-white/10 bg-navy-900 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-white/60">{k}</p>
              <p className="font-display mt-1 text-xl font-bold text-white">{v}</p>
            </div>
          ))}
        </div>

        <nav aria-label="Sections" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {[["season", "Season & prizes"], ...sections.map((x) => [x.id, x.title]), ["entry", "Membership"]].map(([id, t]) => (
            <a key={id} href={`#${id}`}>{t}</a>
          ))}
        </nav>

        <h2 id="season">Season structure and prizes</h2>
        <p>{s.order}</p>
        <ul>
          {s.competitions.map((c) => (
            <li key={c.name}><strong>{c.name}:</strong> {c.text} {c.prizes.join(", ")}.</li>
          ))}
          <li><strong>Awards:</strong> {s.awards.join(". ")}.</li>
        </ul>

        {sections.map((sec) => (
          <section key={sec.id}>
            <h2 id={sec.id}>{sec.title}</h2>
            <ul>{sec.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
          </section>
        ))}

        <h2 id="entry">Team membership</h2>
        <ul>
          <li>Follow the Slick and Supreme Discord.</li>
          <li>Every player <Link href="/sign-up">signs up on the website</Link> and picks their team.</li>
          <li>The manager <Link href="/enter">pays the team membership</Link>: £{s.entryFee} season membership fee plus a £{s.deposit} refundable participation deposit.</li>
          <li>Membership includes: {s.membershipBenefits.join("; ").toLowerCase()}.</li>
          {s.rules.slice(2).map((r) => <li key={r}>{r}</li>)}
          <li>Register by {s.registrationDeadline}. The season starts {s.startDate}.</li>
        </ul>
        <p>{s.prizeFunding}</p>
        <p>By becoming a member you agree to these rules and our <Link href="/terms">terms of use</Link>.</p>
      </LegalPage>
    </>
  );
}
