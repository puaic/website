import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap inner">
      <h1>Page unavailable</h1>
      <Link className="btn" href="/">
        Return home
      </Link>
    </div>
  );
}
