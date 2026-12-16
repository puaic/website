"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap inner">
      <h1>We couldn’t load this page</h1>
      <p>Check your connection and try again.</p>
      <div className="actions">
        <button className="btn" onClick={reset}>
          Try again
        </button>
        <Link href="/">Home</Link>
      </div>
    </main>
  );
}
