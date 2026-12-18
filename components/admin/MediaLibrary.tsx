import Link from "@/components/FeedbackLink";
import { db, rows } from "@/lib/server/db";
import { provider } from "@/lib/server/media";
import { people } from "@/lib/people";
import { Picture } from "../Editorial";
import { Upload } from "./Upload";
export async function MediaLibrary({ page }: { page: number }) {
  const files = await rows<{ id: string; alt: string }>(
    db(),
    "SELECT id,alt FROM cms_media ORDER BY uploaded_at DESC LIMIT 26 OFFSET " +
      page * 25,
  );
  const list = [
    ...files
      .slice(0, 25)
      .map((f) => ({ src: "/api/media/" + f.id, label: f.alt })),
    ...(page
      ? []
      : people
          .filter((p) => p.portrait)
          .map((p) => ({ src: p.portrait!, label: p.fullName }))),
  ];
  const usage = await rows<{
    id: string;
    kind: string;
    payload: string | object;
  }>(
    db(),
    "SELECT d.id,d.kind,v.payload FROM cms_documents d JOIN cms_versions v ON d.id=v.doc_id AND v.revision IN(d.version_no,d.live_version) LIMIT 2000",
  );
  return (
    <>
      <h1>Media library</h1>
      <p>Published and draft references · original assets are retained.</p>
      {provider() ? (
        <Upload />
      ) : (
        <p role="status">
          Uploads locked. This environment needs separate restricted Cloudinary
          credentials.
        </p>
      )}
      {list.map((f) => (
        <div className="deskRow" key={f.src}>
          <Picture src={f.src} alt={f.label} />
          <strong>{f.label}</strong>
          <div>
            {Array.from(
              new Set(
                usage
                  .filter((r) => JSON.stringify(r.payload).includes(f.src))
                  .map((r) => r.kind + "/" + r.id),
              ),
            ).map((path) => (
              <p key={path}>
                <Link href={"/admin/content/" + path}>{path}</Link>
              </p>
            ))}
          </div>
        </div>
      ))}
      {page > 0 && <Link href={"?page=" + (page - 1)}>Previous</Link>}{" "}
      {files.length > 25 && <Link href={"?page=" + (page + 1)}>Next</Link>}
    </>
  );
}
