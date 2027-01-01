import { Intro } from "@/components/Sections";
import { Verify } from "./Verify";
import Link from "next/link";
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
          <h2>Check by Student ID</h2>
          <p>
            No sign-in is needed. For active members who have consented to public verification, this shows their name and club designation. Email and contact details are never shown.
          </p>
          <Verify self />
        </section>
        <section className="panel">
          <h2>Check a membership card</h2>
          <p>
            Enter the Membership ID printed on a card, or open its QR link.
            Use the Student ID form to check a member’s name and club designation.
          </p>
          <Verify self={false} />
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
