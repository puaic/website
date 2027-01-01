"use client";
import { useState } from "react";
import Link from "next/link";
export function MessageForm({
  campaign,
  questions = "",
  preview = false,
}: {
  campaign?: string;
  questions?: string;
  preview?: boolean;
}) {
  const [busy, set] = useState(false),
    [done, finish] = useState(false),
    [message, notify] = useState("");
  if (done)
    return (
      <div role="status">
        <p>
          {campaign
            ? "Application received for committee review."
            : "Message saved in the club inbox."}
        </p>
        {campaign && (
          <p>
            After approval, check your membership using your Student ID on the{" "}
            <Link className="textLink" href="/verify">
              membership verification page
            </Link>
            . No automatic email is sent.
          </p>
        )}
      </div>
    );
  return (
    <form
      className="panel cmsMessage"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || preview) return;
        set(true);
        notify("");
        const f = new FormData(e.currentTarget);
        try {
          const response = await fetch("/api/inbox", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...Object.fromEntries(f),
              answers: f.getAll("answer"),
              campaign,
              questions,
              consent: f.has("consent"),
              ...(campaign ? { public_consent: f.has("public_consent") } : {}),
            }),
          });
          const data = await response.json();
          if (response.status === 201 && data.received === true) finish(true);
          else notify(data.error || "Unable to confirm submission.");
        } catch {
          notify("Unable to confirm submission. Please contact the club.");
        } finally {
          set(false);
        }
      }}
    >
      <h3>{campaign ? "Apply for membership" : "Send a message"}</h3>
      <input type="hidden" name="website" defaultValue="" />
      <label>
        Full name
        <input name="name" required maxLength={160} />
      </label>
      {campaign ? (
        <>
          <label>
            Student ID
            <input
              name="student_id"
              required
              maxLength={40}
              autoComplete="off"
            />
          </label>
          <label>
            Phone / WhatsApp
            <input
              name="phone"
              type="tel"
              required
              maxLength={30}
              autoComplete="tel"
            />
          </label>
        </>
      ) : (
        <label>
          Email
          <input type="email" name="email" required maxLength={254} />
        </label>
      )}
      {!campaign && (
        <label>
          Subject
          <input name="subject" required maxLength={160} />
        </label>
      )}
      {questions
        .split("\n")
        .filter(Boolean)
        .map((q, i) => (
          <label key={i}>
            {q}
            <input name="answer" required maxLength={500} />
          </label>
        ))}
      {!campaign && (
        <label>
          Message
          <textarea name="message" required minLength={3} maxLength={4000} />
        </label>
      )}
      <label>
        <input type="checkbox" name="consent" required /> I consent to PUAIC
        storing these details privately to review and respond to my{" "}
        {campaign ? "application" : "message"}. For correction or deletion,
        contact the club.
      </label>
      {campaign && (
        <label>
          <input type="checkbox" name="public_consent" /> If approved, I consent
          to public verification of my name, club designation and active status
          by Student ID, and name, masked ID, department, term, role and status
          by membership card. My phone stays private.
        </label>
      )}
      <p role="status">{message}</p>
      <button className="btn" disabled={busy || preview}>
        {preview ? "Preview only" : busy ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
