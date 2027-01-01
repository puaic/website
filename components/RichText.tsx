import { T } from "@/components/Language";
import { Fragment, type ReactNode } from "react";
export function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^\s)]+\))/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2,-2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1,-1)}</em>;
    const link = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(part);
    if (link && (/^https:\/\//i.test(link[2]) || /^\/(?!\/)/.test(link[2])) && !/[\\\u0000- ]/.test(link[2]))
      return <a className="textLink" key={i} href={link[2]}><T>{link[1]}</T></a>;
    return <Fragment key={i}><T>{part}</T></Fragment>;
  });
}
export function RichText({text}: {text: string}) {
  return <>{text.split(/\n\s*\n/).map((p,i) =>
    p.split("\n").every((line) => /^- /.test(line))
      ? <ul key={i}>{p.split("\n").map((line,j)=><li key={j}>{inline(line.slice(2))}</li>)}</ul>
      : <p key={i} style={{whiteSpace:"pre-line"}}>{inline(p)}</p>
  )}</>;
}
