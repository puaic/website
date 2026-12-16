import Link from "next/link";
export default function Missing() {
  return (
    <main className="wrap inner">
      <div className="eyebrow">PUAIC · 404</div>
      <h1>Page not found</h1>
      <p>This page may have moved or the profile is no longer public.</p>
      <div className="actions">
        <Link className="btn" href="/people">
          Back to People
        </Link>
        <Link className="textLink" href="/">
          Return home
        </Link>
      </div>
    </main>
  );
}
