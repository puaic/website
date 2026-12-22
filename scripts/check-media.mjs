// Only check configured production releases, never local or Preview builds.
// This reads at most one public image record. Do not log provider responses.
const { VERCEL_ENV } = process.env;
const MEDIA_SCOPE = process.env.MEDIA_SCOPE?.trim();
const MEDIA_CLOUD = process.env.MEDIA_CLOUD?.trim();
if (VERCEL_ENV !== "production") process.exit(0);
const key = process.env.MEDIA_KEY?.trim();
const secret = process.env.MEDIA_SECRET?.trim();
let reason = "environment scope";
try {
  if (MEDIA_SCOPE !== VERCEL_ENV) throw Error();
  reason = "product environment";
  if (MEDIA_CLOUD !== "jn5vu2qo") throw Error();
  reason = "missing credentials";
  if (!key || !secret) throw Error();
  reason = "provider connection";
  const params = new URLSearchParams({
    expression: "resource_type:image AND type:upload AND asset_folder:puaic/*",
    max_results: "1",
  });
  const response = await fetch(
    "https://api.cloudinary.com/v1_1/" +
      MEDIA_CLOUD +
      "/resources/search?" +
      params,
    {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization:
          "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
      },
    },
  );
  reason = "HTTP " + response.status;
  if (!response.ok) throw Error();
  reason = "no matching club assets";
  const { resources } = await response.json();
  if (
    !resources?.some((r) => r.asset_id && r.asset_folder?.startsWith("puaic/"))
  )
    throw Error();
  console.log("Cloudinary production media search verified.");
} catch {
  console.error("Cloudinary media check failed (" + reason + ").");
  process.exitCode = 1;
}
