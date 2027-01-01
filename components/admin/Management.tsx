import { T } from "@/components/Language";
import {
  BookOpen,
  ChevronRight,
  Contact,
  FileText,
  FolderKanban,
  House,
  Images,
  PanelTop,
  Pencil,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import Link from "@/components/FeedbackLink";
import { Picture } from "../Editorial";
import { publicEvents } from "@/lib/public-event";
import { published } from "@/lib/server/cms";
import type { Entry, Publication } from "@/lib/cms";

type Row = [LucideIcon, string, string, string];
function Rows({ items, edit = false }: { items: Row[]; edit?: boolean }) {
  return (
    <div className="manageList">
      {items.map(([Icon, title, description, url]) => (
        <Link href={"/admin/" + url} key={url} className="manageRow">
          <span className="manageIcon">
            <Icon size={20} />
          </span>
          <span>
            <strong><T>{title}</T></strong>
            <small><T>{description}</T></small>
          </span>
          {edit ? (
            <span className="editLabel">
              <Pencil size={15} />
              <T>{"Edit"}</T></span>
          ) : (
            <ChevronRight size={18} />
          )}
        </Link>
      ))}
    </div>
  );
}
export function WebsiteContent({ owner }: { owner: boolean }) {
  return (
    <>
      <h1><T>{"Website Content"}</T></h1>
      <p><T>{"Edit a section, preview the saved draft and publish when ready."}</T></p>
      <Rows
        edit
        items={[
          [
            House,
            "Homepage",
            "Main heading, featured events and section order",
            "content/home/home",
          ],
          [
            BookOpen,
            "About",
            "Club introduction and page content",
            "content/intro/intro-about",
          ],
          [
            FolderKanban,
            "Projects",
            "Project descriptions, images and links",
            "content/projects",
          ],
          [
            Contact,
            "Contact Information",
            owner
              ? "Public email, phone and address"
              : "Contact page introduction",
            owner ? "content/settings/settings" : "content/intro/intro-contact",
          ],
        ]}
      />
      <details className="manageMore">
        <summary><T>{"Other pages"}</T></summary>
        <Rows
          edit
          items={[
            [
              PanelTop,
              "Page introductions",
              "Headings and summaries, including the Contact page",
              "content/intro",
            ],
            [
              FileText,
              "Custom pages",
              "Additional published pages and drafts",
              "content/pages",
            ],
          ]}
        />
      </details>
    </>
  );
}
export function SettingsPage({ owner }: { owner: boolean }) {
  const advanced: Row[] = [
    [
      Trash2,
      "Recycle bin",
      "Review and restore removed content",
      "content/trash",
    ],
  ];
  if (owner)
    advanced.push(
      [
        ShieldCheck,
        "Administrators",
        "Manage permissions and account access",
        "access",
      ],
      [ScrollText, "Activity log", "Review administrative changes", "audit"],
    );
  return (
    <>
      <h1><T>{"Settings"}</T></h1>
      <Rows
        items={[
          ...(owner
            ? [
                [
                  SlidersHorizontal,
                  "Website settings",
                  "Club details and footer",
                  "content/settings/settings",
                ] as Row,
              ]
            : []),
          [
            Images,
            "Media library",
            "Find uploaded images and where they are used",
            "media",
          ],
          [BookOpen, "Help", "Read the administration guide in Bangla", "help"],
        ]}
      />
      <details className="manageMore">
        <summary><T>{"Advanced Settings"}</T></summary>
        <Rows items={advanced} />
      </details>
    </>
  );
}
function Photos({ items }: { items: Publication[] }) {
  return (
    <div className="photoGrid">
      {items.map(({ id, kind, data: d }) => {
        const photos = [
          ...(d.image ? [{ value: d.image, text: d.alt || d.title }] : []),
          ...(d.blocks || []).filter((b) => b.kind === "image" && b.value),
        ];
        const href = "/admin/content/" + kind + "/" + id;
        return (photos.length ? photos : [null]).map((p, i) => (
          <Link key={id + "-" + i} href={href}>
            {p ? (
              <Picture src={p.value} alt={p.text || d.title} sizes="240px" />
            ) : (
              <span className="emptyPhoto"><T>{"No photo selected"}</T></span>
            )}
            <strong>{d.title}</strong>
            <small>
              <Pencil size={14} />{" "}
              {kind === "event" ? "Edit recap" : "Edit photos"}
            </small>
          </Link>
        ));
      })}
    </div>
  );
}
export async function GalleryGrid({
  items,
  recaps,
  page,
  url,
  search,
}: {
  items: Entry[];
  recaps: boolean;
  page: number;
  url: string;
  search: string;
}) {
  const site = recaps ? await published() : null;
  const events =
    site?.items.filter(
      (i) =>
        i.kind === "event" &&
        (i.data.image || i.data.blocks?.some((b) => b.kind === "image")),
    ) || [];
  const visible = new Set(
    events.length ? (await publicEvents()).map((e) => e.slug) : [],
  );
  const included = events.filter(
    (e) =>
      visible.has(e.data.slug) &&
      e.data.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      {!items.length && !included.length && (
        <p>No photos to show. Add photos or publish an event recap.</p>
      )}
      <Photos items={items} />
      {included.length > page * 12 && (
        <>
          <h2><T>{"Event photos"}</T></h2>
          <Photos items={included.slice(page * 12, (page + 1) * 12)} />
          {included.length > (page + 1) * 12 && (
            <Link className="textLink" href={url + (page + 1)}>
              <T>{"More event albums"}</T></Link>
          )}
        </>
      )}
    </>
  );
}
