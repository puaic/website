// Only check configured production releases, never local or Preview builds.
// This reads at most one public image record. Do not log provider responses.
const { VERCEL_ENV } = process.env;
const MEDIA_SCOPE = process.env.MEDIA_SCOPE?.trim();
const MEDIA_CLOUD = process.env.MEDIA_CLOUD?.trim();
if (VERCEL_ENV !== "production") process.exit(0);
const key = process.env.MEDIA_KEY?.trim();
const secret = process.env.MEDIA_SECRET?.trim();
// Cloudinary errors may echo identifiers. Only emit fixed diagnostic labels.
function category(message) {
  if (/unknown api key|invalid api key|api key .*not found/i.test(message))
    return "unknown API key";
  if (/invalid api secret|invalid secret|secret mismatch/i.test(message))
    return "invalid API secret";
  if (
    /invalid credentials|bad authentication|invalid authentication/i.test(
      message,
    )
  )
    return "invalid credentials";
  if (
    /not allowed|permission|forbidden|not authorized|access denied|insufficient|restricted/i.test(
      message,
    )
  )
    return "access denied";
  if (/disabled|inactive|suspended/i.test(message)) return "disabled";
  if (/invalid cloud|unknown cloud|cloud name/i.test(message))
    return "unknown product environment";
  if (/invalid expression|search expression|syntax error/i.test(message))
    return "invalid expression";
  if (/unauthorized/i.test(message)) return "unauthorized";
  return "unclassified response";
}
let reason = "environment scope";
try {
  if (MEDIA_SCOPE !== VERCEL_ENV) throw Error();
  reason = "product environment";
  if (MEDIA_CLOUD !== "jn5vu2qo") throw Error();
  reason = "missing credentials";
  if (!key || !secret) throw Error();
  reason = "credential formatting";
  if (
    /[\s"':=]/.test(key) ||
    /[\s"':]/.test(secret) ||
    /^MEDIA_SECRET=/.test(secret)
  )
    throw Error();
  reason = "provider connection";
  const authorization =
    "Basic " + Buffer.from(key + ":" + secret).toString("base64");
  const base = "https://api.cloudinary.com/v1_1/" + MEDIA_CLOUD + "/resources/";
  // Match the JSON request used by Cloudinary's Node SDK and the CMS.
  const response = await fetch(base + "search", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: authorization,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      expression:
        "resource_type:image AND type:upload AND asset_folder:puaic/*",
      max_results: 1,
    }),
  });
  reason = "HTTP " + response.status;
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    reason +=
      " " +
      category(
        body?.error?.message ?? response.headers.get("x-cld-error") ?? "",
      );
    if ([401, 403].includes(response.status)) {
      // Same key pair, read-only reachability probe independent of search/folders.
      const ping = await fetch(
        "https://api.cloudinary.com/v1_1/" + MEDIA_CLOUD + "/ping",
        {
          headers: { Authorization: authorization },
          redirect: "error",
          signal: AbortSignal.timeout(6000),
        },
      ).catch(() => null);
      reason += ", ping " + (ping?.status ?? "unavailable");
    }
    throw Error();
  }
  reason = "invalid search response";
  const { resources } = await response.json();
  if (!Array.isArray(resources)) throw Error();
  if (
    !resources.some(
      (r) =>
        r.asset_id &&
        r.asset_folder?.startsWith("puaic/") &&
        r.resource_type === "image" &&
        r.type === "upload",
    )
  ) {
    reason =
      "HTTP " +
      response.status +
      (resources.length ? " unexpected search metadata" : " empty search");
    // Diagnostic only. A direct listing never substitutes for successful search.
    const folder = await fetch(
      base + "by_asset_folder?asset_folder=puaic%2Fadvisory&max_results=1",
      {
        headers: { Authorization: authorization },
        redirect: "error",
        signal: AbortSignal.timeout(6000),
      },
    ).catch(() => null);
    reason += ", advisory " + (folder?.status ?? "unavailable");
    if (folder?.ok) {
      const data = await folder.json().catch(() => null);
      reason += data?.resources?.length ? " visible" : " empty";
    }
    throw Error();
  }
  console.log("Cloudinary production media search verified.");
} catch {
  console.error("Cloudinary media check failed (" + reason + ").");
  process.exitCode = 1;
}
