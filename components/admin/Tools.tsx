import { T } from "@/components/Language";
import { SettingsPage } from "./Management";
import { notFound } from "next/navigation";
import Link from "@/components/FeedbackLink";
import type { Actor } from "@/lib/server/security";
import { rows, db } from "@/lib/server/db";
import { DeskForm } from "./DeskForm";
import { dateLabel, pageIndex, type Query } from "./Publishing";
import { MediaLibrary } from "./MediaLibrary";
import { Members } from "./Members";
import { RequestStatusBadge } from "./MembershipRequests";
import { requestFilter, filteredRequestStatuses } from "@/lib/membership-requests";
export async function Tools({
  actor,
  path,
  query,
}: {
  actor: Actor;
  path: string;
  query: Query;
}) {
  const filter = requestFilter(query.requestStatus);
  const page = pageIndex(query),
    limit = " LIMIT 26 OFFSET " + page * 25;
  const nav = (n: number) => (
    <nav className="opButtons">
      {page > 0 && (
        <Link
          href={
            (path === "inbox/membership" ? "?requestStatus="+filter+"&applications=" : "?page=") +
            (page - 1)+(path==="inbox/membership"?"#membership-applications":"")
          }
        >
          <T>{"Previous"}</T></Link>
      )}
      {n > 25 && (
        <Link
          href={
            (path === "inbox/membership" ? "?requestStatus="+filter+"&applications=" : "?page=") +
            (page + 1)+(path==="inbox/membership"?"#membership-applications":"")
          }
        >
          <T>{"Next"}</T></Link>
      )}
    </nav>
  );
  if (path === "settings")
    return <SettingsPage owner={actor.role === "owner"} />;
  if (path === "help")
    return (
      <article lang="bn">
        <h1>প্রশাসন নির্দেশিকা</h1>
        <h2>পরিবেশ ও নিরাপত্তা</h2>
        <p>
          উপরে LOCAL মানে আপনার কম্পিউটার, PREVIEW মানে পরীক্ষার সাইট। কেবল
          PRODUCTION-এ প্রকাশ করলে মূল সাইটে দেখা যায়। সতর্কতা দেখালে কাজ বন্ধ রাখুন।
          সংবেদনশীল কাজের আগে Reauthenticate চাপুন।
        </p>
        <h2>লেখা ও ছবি</h2>
        <p>
          মেনু থেকে বিভাগ বেছে Create draft বা আগের লেখা খুলুন। Save draft, তারপর
          Content preview দিয়ে আসল লেআউট দেখুন। Review & publish-এ পরিবর্তন যাচাই
          করে প্রকাশ করুন। পুরোনো সংস্করণ Restore as draft দিয়ে ফেরানো যায়। Recycle
          bin থেকেও একই নিয়মে ফেরান।
        </p>
        <h2>পরিচিতি ও কমিটি</h2>
        <p>
          People থেকে নাম, ছবি ও প্রকাশযোগ্য তথ্য যোগ করুন। Committees-এ আলাদা সেশন
          খুলে প্রকাশিত ব্যক্তির পদ ঠিক করুন। Review activation-এর পর আগের সেশন
          আর্কাইভে থাকবে।
        </p>
        <h2>ইভেন্ট ও আবেদন</h2>
        <p>
          Event desk থেকে নতুন ইভেন্ট তৈরি করুন। ঢাকার সময়, আসন ও ফর্ম যাচাই করুন।
          Participants থেকে অনুমোদন, উপস্থিতি ও ডাউনলোড করা যায়। Membership
          campaigns থেকে আলাদা সদস্যপদ আবেদন খুলুন। কাজ শেষে Sign out করুন।
        </p>
      </article>
    );
  if (path === "media" && actor.role !== "reviewer")
    return <MediaLibrary page={page} />;
  if (actor.role !== "owner") notFound();
  if (path === "audit") {
    const log = await rows<{
      operation: string;
      created_at: Date;
      target_id: string;
    }>(
      db(),
      "SELECT operation,created_at,target_id FROM admin_audit ORDER BY created_at DESC,id" +
        limit,
    );
    return (
      <>
        <h1><T>{"Activity log"}</T></h1>
        {log.slice(0, 25).map((r, i) => (
          <div className="deskRow" key={i}>
            <span>{dateLabel(r.created_at)}</span>
            <strong>{r.operation}</strong>
            <span>{r.target_id.slice(0, 8)}</span>
          </div>
        ))}
        {nav(log.length)}
      </>
    );
  }
  if (path === "access") {
    const users = await rows<{
      id: string;
      email: string;
      enabled: number;
      role_name: string;
    }>(
      db(),
      "SELECT id,email,enabled,role_name FROM admin_users ORDER BY created_at,id" +
        limit,
    );
    return (
      <>
        <h1><T>{"Administrators"}</T></h1>
        <p>
          Owners control access, publishing and exports. Editors manage content
          and events. Reviewers manage participants. A verified Google address
          must also be on the operator’s allowlist. Reauthenticate before
          changing access.
        </p>
        <p className="deskReview" role="status">
          {actor.fresh
            ? "Recent Google sign-in verified. You can save access changes for up to one hour from authentication."
            : "Before changing access, select Reauthenticate at the top. Choose the same club Google account. If Google still reports an older sign-in, sign into that account again in a private browser window, then sign into this portal there. You do not need to sign out of this portal. Missing recent sign-in evidence blocks only sensitive actions."}
        </p>
        {[
          ...users.slice(0, 25),
          { id: "new", email: "", enabled: 1, role_name: "reviewer" },
        ].map((r) =>
          r.id === actor.id ? (
            <p key={r.id}><T>{"Your owner account is protected."}</T></p>
          ) : (
            <DeskForm key={r.id} action="access">
              <label>
                {r.email ? "Account" : "Add an administrator"}
                <input
                  name="email"
                  type="email"
                  required
                  readOnly={!!r.email}
                  defaultValue={r.email}
                />
              </label>
              <label>
                <T>{"Role"}</T><select name="role" defaultValue={r.role_name}>
                  {["reviewer", "editor", "owner"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  name="enabled"
                  type="checkbox"
                  defaultChecked={!!r.enabled}
                />{" "}
                <T>{"Active"}</T></label>
            </DeskForm>
          ),
        )}
        {nav(users.length)}
      </>
    );
  }
  const kind = path.split("/")[1],
    member = kind === "membership";
  const selected = member ? filteredRequestStatuses(filter) : [];
  const items = await rows<{
    id: string;
    subject: string;
    email: string | null;
    student_id: string | null;
    phone: string | null;
    full_name: string;
    message: string;
    status: string;
    notes: string;
    revision: number;
    member_code: string;
    created_at: Date;
  }>(
    db(),
    "SELECT i.id,i.subject,i.email,i.full_name,i.student_id,i.phone,i.message,i.status,i.notes,i.revision,COALESCE(a.member_code,i.member_code) AS member_code,i.created_at FROM cms_inbox i LEFT JOIN member_applications a ON a.application_id=i.id WHERE i.kind=?" + (member && filter!=="all" ? " AND i.status IN ("+selected.map(()=>"?").join(",")+")" : "") + " ORDER BY i.created_at DESC,i.id" +
      limit,
    [kind,...(member&&filter!=="all"?selected:[])],
  );
  return (
    <>
      <section className={member?"membershipApplicationsPanel":undefined}>
      {member ? <div id="membership-applications" className="requestListHeading"><h2><T>Membership applications</T></h2><a href="?requestStatus=all#membership-applications"><T>All applications</T></a></div> : <h1><T>{"Contact inbox"}</T></h1>}
      {!items.length && <p><T>{"No submissions on this page."}</T></p>}
      {items.slice(0, 25).map((r) => (
        <details className={member?"opBox requestRow":"opBox"} key={r.id + "-" + r.revision}>
          <summary>
            {member?<><span className="requestRowContent"><strong>{r.full_name}</strong><small>{r.subject} · {dateLabel(r.created_at)}</small></span><RequestStatusBadge status={r.status}/></>:<>{r.subject} · {r.status} · {dateLabel(r.created_at)}</>}
          </summary>
          <p>
            {r.full_name}
            {r.email ? " · " + r.email : ""}
          </p>
          {member && (
            <p>
              Student ID: {r.student_id || "Not supplied"} · Phone:{" "}
              {r.phone || "Not supplied"}
            </p>
          )}
          {r.message && <p style={{ whiteSpace: "pre-wrap" }}>{r.message}</p>}
          {r.member_code && <p>Member ID · {r.member_code}</p>}
          <DeskForm action="moderate">
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="revision" value={r.revision} />
            <label>
              <T>{"Status"}</T><select name="status" defaultValue={r.status}>
                {[
                  "new",
                  "read",
                  ...(member ? ["approved", "rejected", "waitlisted"] : []),
                  "archived",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              <T>{"Private notes"}</T><textarea name="notes" defaultValue={r.notes} maxLength={2000} />
            </label>
          </DeskForm>
        </details>
      ))}
      {nav(items.length)}
      </section>
      {member && (
        <div id="member-start" className="membershipMemberPanel">
          <p className="deskReview" role="status">
            <T>{"Import, export and QR cards are available while signed in."}</T></p>
          <Members
            pending={items
              .slice(0, 25)
              .filter((r) => ["new", "read", "waitlisted"].includes(r.status))
              .map((r) => ({
                code: r.id,
                revision: r.revision,
                name: r.full_name,
                campaign: r.subject,
              }))}
          />
        </div>
      )}
    </>
  );
}
