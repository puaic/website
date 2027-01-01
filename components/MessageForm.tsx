"use client";
import { T } from "@/components/Language";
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
          <T>{campaign
            ? "Application received for committee review."
            : "Message saved in the club inbox."}</T>
        </p>
        {campaign && (
          <p><T>
            After approval, check your membership using your Student ID on the</T><T>{" "}</T>
            <Link className="textLink" href="/verify"><T>
              membership verification page
            </T></Link><T>
            . No automatic email is sent.
          </T></p>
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
      <h3><T>{campaign ? "Apply for membership" : "Send a message"}</T></h3>
      <input type="hidden" name="website" defaultValue="" />
      <label><T>
        Full name
        </T><input name="name" required maxLength={160} />
      </label>
      <T>{campaign ? (
        <>
          <label><T>
            Student ID
            </T><input
              name="student_id"
              required
              maxLength={40}
              autoComplete="off"
            />
          </label>
          <label><T>
            Phone / WhatsApp
            </T><input
              name="phone"
              type="tel"
              required
              maxLength={30}
              autoComplete="tel"
            />
          </label>
        </>
      ) : (
        <label><T>
          Email
          </T><input type="email" name="email" required maxLength={254} />
        </label>
      )}</T>
      {!campaign && (
        <label><T>
          Subject
          </T><input name="subject" required maxLength={160} />
        </label>
      )}
      {questions
        .split("\n")
        .filter(Boolean)
        .map((q, i) => (
          <label key={i}>
            <T>{q}</T>
            <input name="answer" required maxLength={500} />
          </label>
        ))}
      {!campaign && (
        <label><T>
          Message
          </T><textarea name="message" required minLength={3} maxLength={4000} />
        </label>
      )}
      <label>
        <input type="checkbox" name="consent" required /><T> I consent to PUAIC
        storing these details privately to review and respond to my</T><T>{" "}</T>
        <T>{campaign ? "application" : "message"}</T><T>. For correction or deletion,
        contact the club.
      </T></label>
      {campaign && (
        <label>
          <input type="checkbox" name="public_consent" /><T> If approved, I consent
          to public verification of my name, club designation and active status
          by Student ID, and name, masked ID, department, term, role and status
          by membership card. My phone stays private.
        </T></label>
      )}
      <p role="status"><T>{message}</T></p>
      <button className="btn" disabled={busy || preview}>
        <T>{preview ? "Preview only" : busy ? "Submitting…" : "Submit"}</T>
      </button>
    </form>
  );
}
