import { notFound } from "next/navigation";
// Resolve the development UI to this server-only boundary in optimized builds.
export function Studio() {
  notFound();
}
