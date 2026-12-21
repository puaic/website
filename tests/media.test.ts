import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { cleanImage } from "../lib/server/media";
test("uploaded images are decoded and normalized; invalid or oversized input fails", async () => {
  const source = await sharp({
    create: { width: 40, height: 30, channels: 3, background: "#354bfa" },
  })
    .jpeg()
    .toBuffer();
  const result = await cleanImage(source);
  assert.equal((await sharp(result).metadata()).format, "webp");
  await assert.rejects(cleanImage(Buffer.from("<svg onload='alert(1)'/>")));
  await assert.rejects(cleanImage(Buffer.alloc(3000001)));
  await assert.rejects(cleanImage(Buffer.alloc(0)));
});
