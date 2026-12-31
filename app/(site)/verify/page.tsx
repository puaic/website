import { Intro } from "@/components/Sections";
import { Verify } from "./Verify";
import Link from "@/components/FeedbackLink";
export const metadata = {
  title: "Verify Membership",
  robots: { index: false, follow: false },
};
export default async function Page() {
  return (
    <div className="wrap inner">
      <Intro
        kind="research"
        title="Verify Membership"
        copy="Check a PUAIC membership card or confirm active membership using a Student ID."
      />
      <div className="split verifyPanels">
        <section className="panel">
          <h2>Check a membership card</h2>
          <p>
            Enter the Membership ID printed on a card, or open its QR link.
            Use the Student ID form for an ID-only status check.
          </p>
          <Verify self={false} />
        </section>
        <section className="panel">
          <h2>Check by Student ID</h2>
          <p>
            No sign-in is needed. This check only confirms whether the ID has
            an active, publicly verifiable PUAIC membership. Personal details
            are not shown.
          </p>
          <Verify self />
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
