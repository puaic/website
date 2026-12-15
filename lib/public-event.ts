import "server-only";
import { notFound } from "next/navigation";
import { bySlug } from "./events";
export async function getEvent(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  if (process.env.NODE_ENV === "development" && slug === "demo-workshop")
    return (await import("./demo")).demo;
  return bySlug(slug) ?? notFound();
}
