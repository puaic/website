import { T } from "@/components/Language";
import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap inner">
      <h1><T>Profile unavailable</T></h1>
      <p><T>This profile may have moved or may no longer be public.</T></p>
      <Link className="btn" href="/people"><T>
        Back to People
      </T></Link>
    </div>
  );
}
