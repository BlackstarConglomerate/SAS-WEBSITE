"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type Alert = {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

const POLL_MS = 60_000;

function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Alerts for the signed-in member: fixture and result changes for their team, and review outcomes. */
export default function NotificationBell({ userId }: { userId: string }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const load = useCallback(async () => {
    const { data, error } = await supabase()
      .from("notifications")
      .select("id, kind, title, body, link, read_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);
    setFailed(!!error);
    if (!error) setAlerts((data ?? []) as Alert[]);
  }, [userId]);

  useEffect(() => {
    // Initial fetch, then refresh every minute and whenever the tab comes back into view.
    const first = setTimeout(load, 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // Close on navigation, outside click and Escape.
  useEffect(() => {
    const close = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(close);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const unread = alerts.filter((a) => !a.read_at).length;

  const markRead = async (ids: string[] | null) => {
    const now = new Date().toISOString();
    setAlerts((list) => list.map((a) => (ids === null || ids.includes(a.id) ? { ...a, read_at: a.read_at ?? now } : a)));
    await supabase().rpc("mark_notifications_read", { p_ids: ids });
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="alerts-panel"
        className="relative rounded p-2 text-white/85 hover:text-white"
      >
        <span className="sr-only">{unread ? `Alerts, ${unread} unread` : "Alerts"}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span aria-hidden className="absolute right-0.5 top-0.5 min-w-[18px] rounded-full bg-pink-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id="alerts-panel"
          className="fixed inset-x-4 top-[calc(100%+0.25rem)] z-50 overflow-hidden sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[22rem] rounded-lg border border-white/15 bg-navy-900 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide">Alerts</h2>
            {unread > 0 && (
              <button type="button" onClick={() => markRead(null)} className="text-sm font-semibold text-pink-400 hover:text-pink-300">
                Mark all read
              </button>
            )}
          </div>
          {failed ? (
            <p className="px-4 py-6 text-sm text-white/70">Alerts couldn&apos;t be loaded. Try again in a minute.</p>
          ) : alerts.length === 0 ? (
            <p className="px-4 py-6 text-sm text-white/70">
              No alerts yet. You&apos;ll hear here when your team&apos;s fixtures or results change, or when an admin reviews something you sent.
            </p>
          ) : (
            <ul className="max-h-[70vh] divide-y divide-white/5 overflow-y-auto">
              {alerts.map((a) => {
                const inner = (
                  <>
                    <span className="flex items-start gap-2">
                      {!a.read_at && <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-pink-500" />}
                      <span className={`font-semibold ${a.read_at ? "text-white/75" : "text-white"}`}>{a.title}</span>
                    </span>
                    {a.body && <span className="mt-0.5 block text-sm text-white/65">{a.body}</span>}
                    <span className="mt-1 block text-xs text-white/50">{ago(a.created_at)}</span>
                  </>
                );
                const cls = "block px-4 py-3 text-left hover:bg-white/5";
                return (
                  <li key={a.id}>
                    {a.link ? (
                      <Link href={a.link} className={cls} onClick={() => !a.read_at && markRead([a.id])}>
                        {inner}
                      </Link>
                    ) : (
                      <button type="button" className={`${cls} w-full`} onClick={() => !a.read_at && markRead([a.id])}>
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
