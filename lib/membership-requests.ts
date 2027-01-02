export const requestStatuses = ["new", "read", "approved", "waitlisted", "rejected", "archived"] as const;
export type RequestStatus = (typeof requestStatuses)[number];
export type RequestFilter = "all" | "pending" | RequestStatus;
export type RequestCounts = Record<RequestStatus, number> & { total: number; pending: number };

export function membershipRequestCounts(rows: {status: string; n: number | string}[]): RequestCounts {
  const counts: RequestCounts = {total:0,pending:0,new:0,read:0,approved:0,waitlisted:0,rejected:0,archived:0};
  for (const row of rows) {
    const value = Number(row.n);
    if (!requestStatuses.includes(row.status as RequestStatus) || !Number.isSafeInteger(value) || value < 0) continue;
    counts[row.status as RequestStatus] += value;
    counts.total += value;
  }
  counts.pending = counts.new + counts.read;
  return counts;
}
export function requestFilter(value: unknown): RequestFilter {
  return value === "pending" || requestStatuses.includes(value as RequestStatus) ? value as RequestFilter : "all";
}
export function filteredRequestStatuses(filter: RequestFilter): RequestStatus[] {
  return filter === "all" ? [...requestStatuses] : filter === "pending" ? ["new","read"] : [filter];
}

export type ApplicationExportRow = {
  full_name: string; student_id: string | null; phone: string | null; email: string | null;
  subject: string; created_at: Date; status: string; member_code: string | null; message: string;
};
export function approvedApplicationGrid(rows: ApplicationExportRow[]): string[][] {
  return [
    ["Full name","Student ID","Phone","Email","Campaign","Submitted (UTC)","Status","Membership ID","Application answers"],
    ...rows.filter(r=>r.status==="approved").map(r=>[
      r.full_name,r.student_id??"",r.phone??"",r.email??"",r.subject,
      r.created_at.toISOString(),r.status,r.member_code??"",r.message,
    ]),
  ];
}
