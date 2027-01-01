"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "pending" | "linkedin";

const LINKEDIN_URL = "https://www.linkedin.com/in/kulsoom-koonj/";

function contactEmail() {
  const recipient = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) ? recipient : "";
}

export function ContactForm({ serviceTitle = "" }: { serviceTitle?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const emailReady = Boolean(contactEmail());

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (String(data.get("company") ?? "").trim()) {
      form.reset();
      setStatus("sent");
      return;
    }

    const recipient = contactEmail();
    if (!recipient) {
      setStatus("linkedin");
      return;
    }
    const subject = serviceTitle ? `Portfolio note about ${serviceTitle} from ${name}` : `Portfolio note from ${name}`;
    const body = `From: ${name} (${email})\n\n${message}`;
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("pending");
  }

  return (
    <form className="d-grid gap-3" onSubmit={onSubmit}>
      {!emailReady ? (
        <p className="contact-note mb-0" role="status">
          Email is not available on this site right now. You can still reach Kulsoom on{" "}
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          .
        </p>
      ) : null}
      <label className="form-label">
        Name
        <input required name="name" autoComplete="name" className="form-control mt-1" />
      </label>
      <label className="form-label">
        Email
        <input required type="email" name="email" autoComplete="email" className="form-control mt-1" />
      </label>
      <label className="form-label">
        Message
        <textarea
          required
          name="message"
          rows={5}
          className="form-control mt-1"
          defaultValue={serviceTitle ? `I would like to talk about ${serviceTitle}.\n\nDetails:\n` : undefined}
        />
      </label>
      <input className="visually-hidden" tabIndex={-1} autoComplete="off" name="company" aria-hidden />
      <button type="submit" className="btn btn-primary rounded-pill contact-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send email"}
      </button>
      {status === "sent" ? (
        <p className="contact-note contact-note-ok mb-0" role="status">
          Your email app has opened. Please send the message there.
        </p>
      ) : null}
      {status === "pending" ? (
        <p className="contact-note mb-0" role="status">
          Your email app should open with the draft. Press Send there to complete it.
        </p>
      ) : null}
      {status === "linkedin" ? (
        <p className="contact-note mb-0" role="status">
          Please use{" "}
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>{" "}
          to send this note. Email is not configured yet.
        </p>
      ) : null}
    </form>
  );
}
