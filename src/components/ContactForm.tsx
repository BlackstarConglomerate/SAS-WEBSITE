"use client";

import { useState } from "react";
import { Field, Notice, inputClass } from "./forms";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required>{(id) => <input id={id} name="name" autoComplete="name" required className={inputClass} />}</Field>
        <Field label="Email" required>{(id) => <input id={id} type="email" name="email" autoComplete="email" required className={inputClass} />}</Field>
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
      <Field label="Message" required>{(id) => <textarea id={id} name="message" rows={5} required className={inputClass} />}</Field>
      {sent && <Notice>This is a preview. The contact form starts sending messages at launch.</Notice>}
      <button type="submit" className="font-display rounded bg-pink-500 px-6 py-3 font-bold uppercase tracking-wide hover:bg-pink-600">Send message</button>
    </form>
  );
}
