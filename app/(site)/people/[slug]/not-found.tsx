import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap inner">
      <h1>Profile unavailable</h1>
      <p>This profile may have moved or may no longer be public.</p>
      <Link className="btn" href="/people">
        Back to People
      </Link>
    </div>
  );
}
