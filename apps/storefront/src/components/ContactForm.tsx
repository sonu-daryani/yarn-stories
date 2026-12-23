"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { FormField } from "@/components/FormField";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) setSent(true);
      else setError(data.error ?? "Could not send your message. Please try again.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <p className="mt-10 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-950/40 dark:text-green-300">
        Thank you. We have your message and sent a confirmation to {email}.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10 space-y-5 border-t border-slate-200 pt-8 dark:border-[#4d372f]">
      <h2 className="text-xl font-semibold text-brand-ink dark:text-slate-100">Send us a message</h2>
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">{error}</p>
      )}
      <FormField label="Your name" id="contact-name" value={name} onChange={setName} required autoComplete="name" />
      <FormField label="Email" id="contact-email" type="email" value={email} onChange={setEmail} required autoComplete="email" />
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-brand-ink dark:text-slate-100">
          Message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={5}
          maxLength={2000}
          rows={5}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-brand-ink outline-none transition-colors placeholder:text-brand-muted focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 dark:border-[#4d372f] dark:bg-[#2c1f1b] dark:text-slate-100"
        />
      </div>
      {/* Hidden from people; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        {sending ? "Sending" : "Send message"}
      </button>
    </form>
  );
}
