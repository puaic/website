import { headers } from "next/headers";
import { auth, signIn, signOut } from "@/lib/server/auth";
import { configured, limit, sameOrigin } from "@/lib/server/security";
import { Intro } from "@/components/Sections";
import { Verify } from "./Verify";
import Link from "next/link";
export const metadata = {
  title: "Verify Membership",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
async function login() {
  "use server";
  const h = await headers();
  sameOrigin(h);
  await limit(h, "student-login", 15);
  await signIn(
    "google",
    { redirectTo: "/verify" },
    { hd: "student.presidency.edu.bd", prompt: "select_account" },
  );
}
async function logout() {
  "use server";
  sameOrigin(await headers());
  await signOut({ redirectTo: "/verify" });
}
export default async function Page() {
  const ready = configured() && process.env.CMS_ENABLED === "1";
  const session = ready ? await auth() : null;
  const signed = !!(session as { university?: boolean } | null)?.university;
  return (
    <div className="wrap inner">
      <Intro
        kind="research"
        title="Verify Membership"
        copy="Check a PUAIC membership card or verify your own membership with your university account."
      />
      <div className="split verifyPanels">
        <section className="panel">
          <h2>Check a membership card</h2>
          <p>
            Enter the Membership ID printed on a card, or open its QR link.
            A Student ID alone cannot be used here.
          </p>
          <Verify self={false} />
        </section>
        <section className="panel">
          <h2>Check my own membership</h2>
          <p>
            Sign in with your @student.presidency.edu.bd Google account, then
            enter the Student ID saved in your member record. Only your own
            membership can be checked.
          </p>
          {signed && <Verify self />}
          {ready ? (
            <form action={signed ? logout : login}>
              <button className="btn">
                {signed ? "Sign out" : "Sign in with Google"}
              </button>
            </form>
          ) : (
            <p>University sign-in is currently unavailable.</p>
          )}
        </section>
      </div>
      <p>
        New to the club? <Link href="/membership">See how to apply</Link>.
        An organizer reviews applications and issues Membership IDs after
        approval.
      </p>
    </div>
  );
}
