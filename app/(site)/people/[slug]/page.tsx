import { Suspense } from "react";
import ProfileLoading from "@/components/ProfileLoading";
import { notFound, permanentRedirect } from "next/navigation";
import { ProfileView } from "@/components/ProfileView";
import { profilePath } from "@/lib/people";
import { origin } from "@/lib/content";
import { socialPortrait } from "@/lib/cloudinary";
import { roster } from "@/lib/roster";
import { publicSite, alias } from "@/lib/server/cms";
type Props = { params: Promise<{ slug: string }> };
async function get({ params }: Props) {
  const { slug } = await params,
    site = await publicSite(),
    all = roster(site);
  const p = all.profiles.find((p) => p.slug === slug);
  if (!p) {
    const old = await alias("people", slug, site);
    if (old) permanentRedirect("/people/" + old.data.slug);
    notFound();
  }
  return {
    p,
    ...all,
    bengali: site.items.find((i) => i.id === p.id)?.data.bengali,
  };
}
export async function generateMetadata(props: Props) {
  const { p } = await get(props),
    url = origin + profilePath(p);
  const title = [p.fullName, p.clubRole, "Presidency University AI Club"].join(
    " | ",
  );
  const description = [
    p.fullName,
    p.clubRole && p.clubRole + " · " + p.committeeTerm,
    p.academicDesignation,
    p.department,
    p.institution || "Presidency University AI Club",
  ]
    .filter(Boolean)
    .join(" — ");
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      title,
      description,
      url,
      images: [
        {
          url: socialPortrait(p.portrait),
          alt: p.portrait ? p.fullName : "PUAIC",
        },
      ],
    },
  };
}

export default async function ProfilePage(props: Props) {
  const data = await get(props);
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileView {...data} />
    </Suspense>
  );
}
