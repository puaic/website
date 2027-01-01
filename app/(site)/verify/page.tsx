import { T } from "@/components/Language";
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
        trail="Verify Membership"
        copy="Check a PUAIC membership card or confirm active membership using a Student ID."
      />
      <div className="split verifyPanels">
        <section className="panel">
          <h2><T>Check by Student ID</T></h2>
          <p><T>
            No sign-in is needed. For active members who have consented to public verification, this shows their name and club designation. Email and contact details are never shown.
          </T></p>
          <Verify self />
        </section>
        <section className="panel">
          <h2><T>Check a membership card</T></h2>
          <p><T>
            Enter the Membership ID printed on a card, or open its QR link.
            Use the Student ID form to check a member’s name and club designation.
          </T></p>
          <Verify self={false} />
        </section>
      </div>
      <p><T>
        New to the club? </T><Link href="/membership"><T>See how to apply</T></Link><T>.
        An organizer reviews applications and issues Membership IDs after
        approval.
      </T></p>
    </div>
  );
}
