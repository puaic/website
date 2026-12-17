import { published } from "@/lib/server/cms";
import { HomeBody } from "@/components/HomeBody";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  return <HomeBody site={await published()} />;
}
