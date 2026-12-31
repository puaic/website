"use client";
import { useState } from "react";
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
      <p role="status">
        {campaign
          ? "Application received for review."
          : "Message saved in the club inbox."}
      </p>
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
      <label>
        Email
        <input type="email" name="email" required maxLength={254} />
      </label>
      {campaign && (
        <p>
          Students: use your @student.presidency.edu.bd address to check your
          membership later with university sign-in.
        </p>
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
      <label>
        {campaign ? "Why would you like to join?" : "Message"}
        <textarea name="message" required minLength={3} maxLength={4000} />
      </label>
      <label>
        <input type="checkbox" name="consent" required /> I consent to PUAIC
        storing these details privately to review and respond to my{" "}
        {campaign ? "application" : "message"}. For correction or deletion,
        contact the club.
      </label>
      <p role="status">{message}</p>
      <button className="btn" disabled={busy || preview}>
        {preview ? "Preview only" : busy ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
