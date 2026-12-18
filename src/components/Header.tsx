"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/useAuth";
import NotificationBell from "./NotificationBell";

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/eafc", label: "EAFC 27" },
  { href: "/league-table", label: "Table" },
  { href: "/fixtures", label: "Fixtures & Results" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/rules", label: "Rules" },
  { href: "/past-winners", label: "Past Winners" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About & Contact" },
];

const gameNav = [
  { href: "/eafc", label: "EAFC 27", live: true },
  { href: "#", label: "More games soon", live: false },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const [adminFor, setAdminFor] = useState<string | null>(null);
  useEffect(() => {
    if (!user) return;
    supabase().from("profiles").select("role").eq("id", user.id).maybeSingle().then(({ data }) => setAdminFor(data?.role === "admin" ? user.id : null));
  }, [user]);
  const isAdmin = !!user && adminFor === user.id;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
      {/* Game / category strip */}
      <div className="hidden border-b border-white/5 bg-navy-950/60 md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 py-1.5 text-xs uppercase tracking-wider text-white/60">
          <span className="text-white/60">Games</span>
          {gameNav.map((g) =>
            g.live ? (
              <Link key={g.label} href={g.href} className="font-semibold text-white/80 hover:text-pink-400">
                {g.label}
              </Link>
            ) : (
              <span key={g.label} className="text-white/55">
                {g.label}
              </span>
            ),
          )}
          <span className="ml-auto text-white/60">Xbox · PS5 · PC</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3" onClick={() => setOpen(false)}>
          <Image src="/images/brand/sas-mark.png" alt="" width={48} height={27} preload />
          <span className="font-display text-xl font-bold uppercase leading-none tracking-wide">
            <span className="text-pink-500">SAS</span> Gaming
          </span>
        </Link>

        <nav aria-label="Main" className="ml-4 hidden flex-1 xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.slice(1).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`font-display whitespace-nowrap rounded px-2.5 py-2 text-[15px] font-semibold uppercase tracking-wide transition-colors ${
                    isActive(item.href) ? "text-pink-400" : "text-white/80 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`ml-auto hidden items-center gap-2 transition-opacity sm:flex ${loading ? "opacity-0" : "opacity-100"}`}>
          {user ? (
            <>
            {isAdmin && (
              <Link href="/admin" className="font-display rounded border border-white/25 px-3 py-2 text-sm font-bold uppercase tracking-wide hover:border-white">
                Admin
              </Link>
            )}
            <Link
              href="/profile"
              className="font-display rounded bg-pink-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white hover:bg-pink-700"
            >
              My profile
            </Link>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="font-display rounded px-4 py-2 text-sm font-semibold uppercase tracking-wide text-white/90 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="font-display rounded bg-pink-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white hover:bg-pink-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {user && (
          <div className="ml-auto sm:ml-0">
            <NotificationBell userId={user.id} />
          </div>
        )}

        <button
          type="button"
          className={`${user ? "ml-1" : "ml-auto"} rounded p-2 text-white sm:ml-1 xl:hidden`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-white/10 bg-navy-900 xl:hidden">
          <ul className="mx-auto max-w-7xl px-4 py-2">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`font-display block border-b border-white/5 py-3 text-lg font-semibold uppercase tracking-wide ${
                    isActive(item.href) ? "text-pink-400" : "text-white/85"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="flex gap-3 py-4 sm:hidden">
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setOpen(false)} className="font-display flex-1 rounded border border-white/25 py-2.5 text-center font-semibold uppercase">
                      Admin
                    </Link>
                  )}
                  <Link href="/profile" onClick={() => setOpen(false)} className="font-display flex-1 rounded bg-pink-600 py-2.5 text-center font-bold uppercase">
                    My profile
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/sign-in" onClick={() => setOpen(false)} className="font-display flex-1 rounded border border-white/20 py-2.5 text-center font-semibold uppercase">
                    Sign in
                  </Link>
                  <Link href="/sign-up" onClick={() => setOpen(false)} className="font-display flex-1 rounded bg-pink-600 py-2.5 text-center font-bold uppercase">
                    Sign up
                  </Link>
                </>
              )}
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
