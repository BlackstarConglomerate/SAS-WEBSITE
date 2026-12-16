import Image from "next/image";
import Link from "next/link";
import { teamById } from "@/lib/data";

export function PageHeader({ kicker, title, intro, children }: { kicker?: React.ReactNode; title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:py-14">
        {kicker && <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">{kicker}</p>}
        <h1 className="font-display mt-2 text-4xl font-extrabold uppercase sm:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-white/70">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-pink-500 pb-2">
      <h2 className="font-display text-2xl font-bold uppercase tracking-wide">{title}</h2>
      {href && (
        <Link href={href} className="font-display text-sm font-semibold uppercase tracking-wide text-pink-400 hover:text-pink-300">
          {linkLabel ?? "View all"} →
        </Link>
      )}
    </div>
  );
}

/** Marks placeholder content so it is never mistaken for live league data. */
export function SampleBadge({ label = "Sample data" }: { label?: string }) {
  return (
    <span
      title="Placeholder for layout. Live data arrives when the admin dashboard is built."
      className="inline-flex items-center rounded-full border border-gold-400/40 bg-gold-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-400"
    >
      {label}
    </span>
  );
}

export function TeamBadge({ id, size = 28 }: { id: string; size?: number }) {
  const team = teamById(id);
  if (team?.logo) {
    return (
      <Image
        src={team.logo}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full bg-black object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="font-display inline-flex shrink-0 items-center justify-center rounded-full bg-navy-600 text-[10px] font-bold"
      style={{ width: size, height: size }}
    >
      {team?.short ?? "?"}
    </span>
  );
}

export function TeamName({ id, size, className = "" }: { id: string; size?: number; className?: string }) {
  const team = teamById(id);
  return (
    <span className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <TeamBadge id={id} size={size} />
      <span className="truncate">{team?.name ?? id}</span>
    </span>
  );
}

export function FormPill({ r }: { r: "W" | "D" | "L" }) {
  const c = r === "W" ? "bg-emerald-500" : r === "D" ? "bg-slate-400" : "bg-rose-500";
  const label = r === "W" ? "Win" : r === "D" ? "Draw" : "Loss";
  return (
    <span title={label} className={`inline-flex h-5 w-5 items-center justify-center rounded-sm text-[10px] font-bold text-navy-950 ${c}`}>
      <span aria-hidden>{r}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "Europe/London" });
}
