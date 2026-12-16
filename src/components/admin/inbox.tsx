"use client";

import { useCallback, useState } from "react";
import { Msg, Panel, Search, btnGhost, input, matches, sb, ukDateTime, useAction, useData } from "./kit";

type Message = { id: string; name: string; email: string; topic: string; message: string; status: "new" | "replied" | "closed"; created_at: string };

export function InboxPanel({ onChange }: { onChange?: () => void }) {
  const [status, setStatus] = useState("new");
  const load = useCallback(() => {
    let q = sb().from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
    if (status) q = q.eq("status", status);
    return q;
  }, [status]);
  const [rows, error, reload] = useData<Message[]>(load as never);
  const act = useAction(() => {
    reload();
    onChange?.();
  });
  const [q, setQ] = useState("");
  const shown = (rows ?? []).filter((m) => matches(q, m.name, m.email, m.topic, m.message));
  const mark = (m: Message, s: Message["status"]) => act.run(() => sb().from("contact_messages").update({ status: s }).eq("id", m.id), s === "replied" ? "Marked as replied." : s === "closed" ? "Closed." : "Moved back to new.");

  return (
    <Panel
      title="Contact inbox"
      intro="Messages sent from the About & contact page. Reply from your own email, then mark them replied."
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search messages" />
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`}>
            <option value="new">New</option>
            <option value="replied">Replied</option>
            <option value="closed">Closed</option>
            <option value="">All</option>
          </select>
        </div>
      }
    >
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <ul className="divide-y divide-white/5">
        {shown.map((m) => (
          <li key={m.id} className="py-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <strong>{m.name}</strong>
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`} className="text-pink-400 underline">{m.email}</a>
              <span className="rounded bg-white/10 px-2 py-0.5 text-xs uppercase text-white/70">{m.topic}</span>
              <span className="text-white/60">{ukDateTime(m.created_at)}</span>
              <span className="ml-auto flex gap-2">
                {m.status !== "replied" && <button className={btnGhost} disabled={act.busy} onClick={() => mark(m, "replied")}>Mark replied</button>}
                {m.status !== "closed" && <button className={btnGhost} disabled={act.busy} onClick={() => mark(m, "closed")}>Close</button>}
                {m.status !== "new" && <button className={btnGhost} disabled={act.busy} onClick={() => mark(m, "new")}>Reopen</button>}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-white/80">{m.message}</p>
          </li>
        ))}
      </ul>
      {rows && shown.length === 0 && <p className="text-sm text-white/65">No messages here.</p>}
    </Panel>
  );
}
