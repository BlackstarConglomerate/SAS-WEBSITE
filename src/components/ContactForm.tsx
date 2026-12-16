"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Field, Notice, inputClass } from "./forms";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get("website")) return setState("sent"); // honeypot: bots fill hidden fields
    setState("sending");
    setError(null);
    const { error } = await supabase().rpc("send_contact_message", {
      p_name: String(f.get("name") ?? ""),
      p_email: String(f.get("email") ?? ""),
      p_topic: String(f.get("topic") ?? ""),
      p_message: String(f.get("message") ?? ""),
    });
    if (error) {
      setState("idle");
      setError(/too many/i.test(error.message) ? "You've sent a few messages already. Try again in an hour." : /check constraint/i.test(error.message) ? "Check your email address and that your message is at least a few words." : "Your message didn't send. Try again.");
      return;
    }
    form.reset();
    setState("sent");
  };

  if (state === "sent") return <Notice tone="success">Thanks, your message has been sent. We&apos;ll reply by email.</Notice>;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required>{(id) => <input id={id} name="name" autoComplete="name" required maxLength={80} className={inputClass} />}</Field>
        <Field label="Email" required>{(id) => <input id={id} type="email" name="email" autoComplete="email" required maxLength={200} className={inputClass} />}</Field>
      </div>
      <Field label="Topic">
        {(id) => (
          <select id={id} name="topic" className={inputClass}>
            <option>General enquiry</option>
            <option>Competitions and entry</option>
            <option>Account or team support</option>
            <option>Partnerships</option>
          </select>
        )}
      </Field>
      <Field label="Message" required>{(id) => <textarea id={id} name="message" rows={5} required minLength={5} maxLength={4000} className={inputClass} />}</Field>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <button type="submit" disabled={state === "sending"} className="font-display rounded bg-pink-600 px-6 py-3 font-bold uppercase tracking-wide hover:bg-pink-700 disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
