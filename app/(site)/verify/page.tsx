import { headers } from "next/headers";
import { auth, signIn, signOut } from "@/lib/server/auth";
import { configured, limit, sameOrigin } from "@/lib/server/security";
import { Intro } from "@/components/Sections";
import { Verify } from "./Verify";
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
    { hd: "pu.edu.bd", prompt: "select_account" },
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
          <h2>Membership card</h2>
          <Verify self={false} />
        </section>
        <section className="panel">
          <h2>My membership</h2>
          <p>
            Use the @pu.edu.bd Google account linked to your membership. Only
            your own Student ID can be checked.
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
    </div>
  );
}
