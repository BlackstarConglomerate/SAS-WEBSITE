"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Slide = { title: string; text: string; href: string; cta: string; image: string };

/** Swipeable carousel: native scroll-snap for touch, arrows and dots for mouse and keyboard. */
export default function Carousel({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + slides.length) % slides.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }, [slides.length]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => goTo(index + 1), 6000);
    return () => clearInterval(t);
  }, [index, paused, goTo]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative self-center overflow-hidden rounded-xl border border-white/10 bg-navy-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {slides.map((s, i) => (
          <Link
            key={s.title}
            href={s.href}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${s.title}`}
            className="group relative block w-full shrink-0 snap-start aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] xl:aspect-[16/11]"
          >
            <Image
              src={s.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 720px, 100vw"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
              preload={i === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              <h2 className="font-display text-3xl font-extrabold uppercase leading-none sm:text-4xl">{s.title}</h2>
              <p className="mt-2 max-w-md text-sm text-white/80 sm:text-base">{s.text}</p>
              <span className="font-display mt-4 inline-block rounded bg-pink-600 px-4 py-2 text-sm font-bold uppercase tracking-wide group-hover:bg-pink-700">
                {s.cta} →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="absolute right-4 top-4 flex gap-2">
        <button type="button" onClick={() => goTo(index - 1)} className="rounded-full bg-navy-950/70 p-2 hover:bg-pink-600" aria-label="Previous slide">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button type="button" onClick={() => goTo(index + 1)} className="rounded-full bg-navy-950/70 p-2 hover:bg-pink-600" aria-label="Next slide">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>

      <div className="absolute bottom-4 right-5 flex gap-1.5 sm:bottom-8 sm:right-8">
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-7 bg-pink-600" : "w-3 bg-white/40 hover:bg-white/70"}`}
          />
        ))}
      </div>
    </section>
  );
}
