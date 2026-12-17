"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";

/** Google Analytics 4 measurement ID (G-XXXXXXX). Without it, no analytics cookies are set and no banner shows. */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "sas-cookie-consent";
const OPEN_EVENT = "sas:cookie-settings";

type Choice = "granted" | "denied" | null;
const CHANGE_EVENT = "sas:cookie-choice";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function clearGaCookies() {
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_") || name === "_gid") {
      for (const domain of [location.hostname, `.${location.hostname.replace(/^www\./, "")}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
      }
      document.cookie = `${name}=; Max-Age=0; path=/`;
    }
  }
}

export function CookieConsent() {
  // "unset" on the server so nothing renders until the browser has read the saved choice.
  const stored = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "", () => "unset");
  const choice: Choice = stored === "granted" || stored === "denied" ? stored : null;
  const [reopened, setReopened] = useState(false);
  const open = stored !== "unset" && (reopened || !choice);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  if (!GA_ID) return null;

  function decide(c: Exclude<Choice, null>) {
    localStorage.setItem(KEY, c);
    if (c === "denied" && choice === "granted") {
      clearGaCookies();
      location.reload();
      return;
    }
    setReopened(false);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {open && (
        <div role="dialog" aria-label="Cookie choices" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-navy-900/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm text-white/80">
              We&apos;d like to use Google Analytics cookies to understand how people use the site, so we can improve it and show supporters and partners our audience. They&apos;re only set if you accept. See our <Link href="/privacy#cookies" className="text-pink-400 underline">privacy policy</Link>.
            </p>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => decide("denied")} className="font-display rounded border border-white/30 px-4 py-2 font-semibold uppercase tracking-wide hover:border-white">Reject</button>
              <button type="button" onClick={() => decide("granted")} className="font-display rounded border border-white/30 px-4 py-2 font-semibold uppercase tracking-wide hover:border-white">Accept</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsLink() {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="underline hover:text-white">
      Cookie settings
    </button>
  );
}
