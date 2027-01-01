import { T } from "@/components/Language";
export default function ProfileLoading() {
  return (
    <div className="wrap inner" role="status">
      <div className="eyebrow"><T>Loading PUAIC…</T></div>
      <progress aria-label="Loading page" />
    </div>
  );
}
