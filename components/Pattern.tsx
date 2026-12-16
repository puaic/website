import { useId } from "react";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Pattern({ kind = "people" }: { kind?: string }) {
  const id = useId().replaceAll(":", "");
  const wave = ["about", "research", "news", "history", "data"].includes(kind);
  const orbit = ["membership", "contact"].includes(kind);
  const solid = ["projects", "gallery", "vision", "robotics"].includes(kind);
  const timeline = kind === "events";
  const nodes = range(32).map((i) => [
    65 + ((i * 139) % 476),
    20 + ((i * 83 + i * i * 7) % 205),
  ]);
  return (
    <svg
      className={"pattern " + kind}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 600 250"
      fill="none"
    >
      <defs>
        <linearGradient id={id} x1="0%" x2="95%" y2="60%">
          <stop stopColor="#6354ff" />
          <stop offset=".55" stopColor="#527dff" />
          <stop offset="1" stopColor="#68eaff" />
        </linearGradient>
      </defs>
      <g stroke={"url(#" + id + ")"} strokeWidth="1.2">
        {wave ? (
          range(26).map((i) => (
            <path
              key={i}
              opacity={0.36 + i * 0.019}
              d={
                kind === "research" || kind === "data"
                  ? "M0 " +
                    (198 - i * 3) +
                    " Q170 260 253 " +
                    (77 + i * 4) +
                    " T600 130"
                  : "M0 " +
                    (170 - i * 3) +
                    " C130 " +
                    (-110 + i * 9) +
                    " 172 " +
                    (360 - i * 4) +
                    " 326 " +
                    (137 - i * 4) +
                    " S481 " +
                    (240 + i * 3) +
                    " 600 110"
              }
            />
          ))
        ) : orbit ? (
          <g transform="translate(323 124)">
            {range(11).map((i) =>
              kind === "membership" ? (
                <circle key={i} cx={(i - 5) * 14} r={53 + i * 5} />
              ) : (
                <ellipse
                  key={i}
                  rx={i * 10 + 3}
                  ry="104"
                  transform="rotate(26)"
                />
              ),
            )}
            {range(7).map((i) => (
              <ellipse
                key={i}
                rx={125 + i * 12}
                ry={24 + i * 5}
                transform={"rotate(" + (-35 + i * 9) + ")"}
                opacity=".5"
              />
            ))}
          </g>
        ) : solid ? (
          range(9).map((i) => (
            <g
              key={i}
              transform={
                "translate(" + (115 + i * 46) + " " + (98 + (i % 3) * 23) + ")"
              }
            >
              <path
                d="M0 -58 54 -28 54 32 0 62 -54 32 -54 -28Z M-54 -28 0 2 54 -28 M0 2V62"
                fill="#142e7844"
              />
              <path d="M-54 32 0 2 54 32 M0 2V-58" strokeDasharray="3 5" />
            </g>
          ))
        ) : timeline ? (
          range(8).map((i) => (
            <path
              key={i}
              d={
                "M5 " +
                (120 + i * 6) +
                " H120 L188 " +
                (52 + i * 5) +
                " H275 L398 " +
                (175 + i * 5) +
                " H446 L540 " +
                (81 + i * 5) +
                " H599"
              }
            />
          ))
        ) : (
          nodes.map(([x, y], i) => (
            <g key={i}>
              {nodes
                .slice(i + 1)
                .filter(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 13000)
                .map(([a, b]) => (
                  <path
                    opacity=".52"
                    key={a}
                    d={"M" + x + " " + y + "L" + a + " " + b}
                  />
                ))}
            </g>
          ))
        )}
      </g>
      {!wave &&
        !solid &&
        (timeline
          ? [
              [120, 128],
              [188, 63],
              [275, 63],
              [398, 186],
              [446, 186],
              [540, 94],
            ]
          : orbit
            ? [
                [222, 106],
                [415, 167],
                [330, 22],
                [294, 225],
              ]
            : nodes
        ).map(([x, y], i) => (
          <g key={x}>
            <circle cx={x} cy={y} r={i % 3 === 0 ? 5 : 3} fill="#9ddaff" />
            <circle
              className="signal"
              cx={x}
              cy={y}
              r="10"
              fill="#4a80ff"
              opacity=".32"
              style={{ animationDelay: -(i % 6) * 0.5 + "s" }}
            />
          </g>
        ))}
    </svg>
  );
}
export function interestArt(interests: string[] = []) {
  const key = interests[0]?.toLowerCase() || "";
  if (key.includes("vision")) return "vision";
  if (key.includes("robot")) return "robotics";
  if (key.includes("data") || key.includes("machine learning")) return "data";
  if (key.includes("language")) return "events";
  if (key.includes("research")) return "research";
  return "people";
}
