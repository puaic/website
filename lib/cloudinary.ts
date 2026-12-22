const base = "https://res.cloudinary.com/jn5vu2qo/image/upload/";

// Stable member ID → approved versioned asset and hand-framed 4:5 rectangle.
// Left, top, width and height are fractions of the original, measured from top left.
type Portrait = { path: string; crop: [number, number, number, number] };
const approved: Record<string, Portrait> = {
  f01: {
    path: "v1797397203/puaic/advisory/mir-mohammad-azad.jpg",
    crop: [0, 0, 1, 0.975],
  },
  f02: {
    path: "v1797397223/puaic/advisory/md-minhazul-alam.jpg",
    crop: [0.056, 0, 0.78, 0.787],
  },
  f03: {
    path: "v1797397218/puaic/advisory/mostofa-kamal-sagor.jpg",
    crop: [0.07, 0, 0.8, 1],
  },
  f04: {
    path: "v1797397235/puaic/advisory/wahid-al-azad-navid.jpg",
    crop: [0, 0, 1, 0.97],
  },
  f05: {
    path: "v1797397228/puaic/advisory/rakesh-debnath.jpg",
    crop: [0.023, 0, 0.954, 1],
  },
  s01: {
    path: "v1797397245/puaic/committee/2026-2027/golam-monayem.jpg",
    crop: [0.16, 0.05, 0.72, 0.9],
  },
  s02: {
    path: "v1797397293/puaic/committee/2026-2027/md-anwar-hossen.png",
    crop: [0.14, 0.08, 0.72, 0.9],
  },
  s03: {
    path: "v1797397250/puaic/committee/2026-2027/md-rasheduzzaman.jpg",
    crop: [0.1, 0, 0.8, 1],
  },
  s04: {
    path: "v1797397283/puaic/committee/2026-2027/waziha-tasnim.png",
    crop: [0, 0, 1, 0.937],
  },
  s05: {
    path: "v1797397255/puaic/committee/2026-2027/nurjahan-akther-mithe.jpg",
    crop: [0.08, 0.058, 0.81, 0.898],
  },
  s07: {
    path: "v1797397269/puaic/committee/2026-2027/shahanaj-akter-mim.jpg",
    crop: [0.118, 0.255, 0.76, 0.637],
  },
  s09: {
    path: "v1797397261/puaic/committee/2026-2027/mita-rani-sutradhar.png",
    crop: [0.24, 0.067, 0.65, 0.889],
  },
  s11: {
    path: "v1797397278/puaic/committee/2026-2027/md-abidullah.png",
    crop: [0.278, 0.249, 0.424, 0.53],
  },
  s12: {
    path: "v1797397273/puaic/committee/2026-2027/monjurul-islam.jpg",
    crop: [0, 0, 0.8, 1],
  },
};

export function portraitPath(id: string) {
  return Object.hasOwn(approved, id) ? approved[id].path : undefined;
}

const byPath = new Map(Object.values(approved).map((p) => [p.path, p.crop]));

export function approvedPortrait(src: string) {
  return byPath.has(src);
}
function delivery(src: string, width: number, format: "auto" | "jpg") {
  const crop = byPath.get(src);
  if (!crop || !Number.isSafeInteger(width) || width < 1)
    throw new Error("Invalid portrait request");
  // Cloudinary treats integer 1 as one pixel and 1.0 as the full dimension.
  const [x, y, w, h] = crop.map((n) => (n === 1 ? "1.0" : n));
  return `${base}c_crop,x_${x},y_${y},w_${w},h_${h}/c_limit,w_${width}/f_${format},q_auto/${src}`;
}

export function portraitLoader({ src, width }: { src: string; width: number }) {
  return delivery(src, width, "auto");
}

export function socialPortrait(src?: string) {
  if (src && byPath.has(src)) return delivery(src, 800, "jpg");
  return src && isLocalPortrait(src) && src.startsWith("/")
    ? src
    : "/brand/wordmark.png";
}

export function isLocalPortrait(src: string) {
  return (
    /^\/(?![\/\\])/.test(src) ||
    /^data:image\/(jpeg|png|webp);base64,/.test(src)
  );
}

export function cmsLoader({ src, width }: { src: string; width: number }) {
  return src + "?w=" + ([240, 480, 960, 1600].find((n) => n >= width) ?? 1600);
}
