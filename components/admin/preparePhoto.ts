// Local processing only. The upload endpoint independently validates every byte.
const types = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/bmp",
  "image/gif",
  "image/heic",
  "image/heif",
];
export const photoTypes = types.join(",");
export function checkSource(file: File) {
  if (!types.includes(file.type))
    throw Error("Choose a supported photo, such as JPEG, PNG or WebP.");
  if (!file.size || file.size > 50_000_000)
    throw Error("Choose a non-empty photo up to 50 MB.");
}

export async function decodePhoto(file: File) {
  checkSource(file);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw Error("This browser cannot read the photo. Try a JPEG or PNG copy.");
  });
  if (bitmap.width * bitmap.height > 64_000_000) {
    bitmap.close();
    throw Error("Choose a photo up to 64 megapixels.");
  }
  return bitmap;
}

export async function preparePhoto(file: File): Promise<Blob> {
  const bitmap = await decodePhoto(file);
  const canvas = document.createElement("canvas");
  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    // Avoid an extra lossy encode when the server can normalize the original.
    if (
      file.size <= 3_000_000 &&
      bitmap.width * bitmap.height <= 16_000_000 &&
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    )
      return file;
    for (const [edge, quality] of [
      [2000, 0.92],
      [2000, 0.82],
      [1600, 0.82],
      [1200, 0.82],
      [800, 0.82],
    ]) {
      const scale = Math.min(1, edge / longest);
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      // Browsers without WebP encoding fall back to PNG, preserving transparency.
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (
        blob?.size &&
        blob.size <= 3_000_000 &&
        ["image/webp", "image/png", "image/jpeg"].includes(blob.type)
      )
        return blob;
    }
    throw Error("Could not compress this photo. Try a smaller copy.");
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}
