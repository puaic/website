"use client";
import { T } from "@/components/Language";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { rememberSubmission } from "./AppliedStatus";
export function MessageForm({
  campaign,
  receiptSlug,
  questions = "",
  preview = false,
  previewSuccess = false,
  previewDuplicate = false,
}: {
  campaign?: string;
  receiptSlug?: string;
  questions?: string;
  preview?: boolean;
  previewSuccess?: boolean;
  previewDuplicate?: boolean;
}) {
  const [busy, set] = useState(false),
    [done, finish] = useState(preview && previewSuccess),
    [message, notify] = useState(""),
    [duplicate, setDuplicate] = useState(preview && previewDuplicate);
  const successRef = useRef<HTMLDivElement>(null);
  const duplicateRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (duplicate && !preview) duplicateRef.current?.focus();
  }, [duplicate, preview]);
  useEffect(() => {
    if (done && !preview && campaign) successRef.current?.focus();
  }, [done, preview, campaign]);
  if (done)
    return campaign ? (
      <div className="membershipSuccess" role="status" tabIndex={-1} ref={successRef}>
        <span className="membershipSuccessIcon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6"/></svg>
        </span>
        <h3><T>Application submitted successfully!</T></h3>
        <p><T>Thank you for applying to PUAIC. We’re excited to have you take this first step.</T></p>
        <div className="membershipSuccessNext">
          <strong><T>What happens next?</T></strong>
          <p><T>Your application has been received and is awaiting committee review.</T></p>
          <p><T>{"After approval, check your membership using your Student ID on the"}</T>{" "}<Link className="textLink" href="/verify"><T>membership verification page</T></Link><T>. No automatic email is sent.</T></p>
        </div>
      </div>
    ) : (
      <div role="status"><p><T>Message saved in the club inbox.</T></p></div>
    );
  return (
    <form
      className="panel cmsMessage"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || preview) return;
        set(true);
        notify("");
        setDuplicate(false);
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
          if (response.status === 201 && data.received === true) {finish(true);if(campaign&&receiptSlug)rememberSubmission("membership",receiptSlug);}
          else if (campaign && response.status === 409 && data.error === "An application already exists for this campaign.") setDuplicate(true);
          else notify(data.error || "Unable to confirm submission.");
        } catch {
          notify("Unable to confirm submission. Please contact the club.");
        } finally {
          set(false);
        }
      }}
    >
      {duplicate && <div className="membershipDuplicate" role="alert" tabIndex={-1} ref={duplicateRef}>
        <span className="membershipDuplicateIcon" aria-hidden="true">!</span>
        <div><h3><T>You have already submitted an application.</T></h3>
          <p><T>This Student ID has an existing application for this campaign. There is no need to submit again.</T></p>
          <p><T>If you entered your Student ID incorrectly, you can correct it below.</T></p>
        </div>
      </div>}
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
              onChange={() => setDuplicate(false)}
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
