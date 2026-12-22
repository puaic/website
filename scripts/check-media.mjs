// Only check configured production releases, never local or Preview builds.
// This reads at most one public image record. Do not log provider responses.
const { VERCEL_ENV, MEDIA_SCOPE, MEDIA_CLOUD } = process.env;
if (VERCEL_ENV !== "production") process.exit(0);
const key = process.env.MEDIA_KEY?.trim();
const secret = process.env.MEDIA_SECRET?.trim();
try {
  if (
    MEDIA_SCOPE !== VERCEL_ENV ||
    MEDIA_CLOUD !== "jn5vu2qo" ||
    !key ||
    !secret
  )
    throw Error();
  const response = await fetch(
    "https://api.cloudinary.com/v1_1/" + MEDIA_CLOUD + "/resources/search",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
      },
      body: JSON.stringify({
        expression:
          "resource_type:image AND type:upload AND asset_folder:puaic/*",
        max_results: 1,
      }),
    },
  );
  if (!response.ok) throw Error();
  const { resources } = await response.json();
  if (
    !resources?.some((r) => r.asset_id && r.asset_folder?.startsWith("puaic/"))
  )
    throw Error();
  console.log("Cloudinary production media search verified.");
} catch {
  console.error(
    "Cloudinary media check failed. Verify the product environment and restricted search access before release.",
  );
  process.exitCode = 1;
}
