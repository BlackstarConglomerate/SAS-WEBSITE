import Image from "next/image";
import type { NewsItem } from "@/lib/data";
import { formatDate } from "./ui";

export default function NewsCard({ item, large = false }: { item: NewsItem; large?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-white/10 bg-navy-900">
      <div className={`relative ${large ? "aspect-[16/9]" : "aspect-[16/10]"} overflow-hidden`}>
        <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-105" />
        <span className="font-display absolute left-3 top-3 rounded bg-pink-500 px-2 py-0.5 text-xs font-bold uppercase tracking-wider">{item.category}</span>
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wider text-white/50">{formatDate(item.date, { day: "numeric", month: "long", year: "numeric" })}</p>
        <h3 className={`font-display mt-1 font-bold uppercase leading-tight ${large ? "text-2xl" : "text-lg"}`}>{item.title}</h3>
        <p className="mt-2 text-sm text-white/70">{item.summary}</p>
      </div>
    </article>
  );
}
