import assert from "node:assert/strict";
import test from "node:test";
import {
  portraitPath,
  portraitLoader,
  socialPortrait,
  isLocalPortrait,
} from "../lib/cloudinary.ts";

test("versioned portraits use one delivery origin and responsive transformations", () => {
  const src = portraitPath("f01");
  assert.equal(src, "v1797397203/puaic/advisory/mir-mohammad-azad.jpg");
  for (const width of [48, 192, 640]) {
    const url = new URL(portraitLoader({ src, width }));
    assert.equal(url.origin, "https://res.cloudinary.com");
    assert.ok(url.pathname.startsWith("/jn5vu2qo/image/upload/c_crop,"));
    assert.ok(
      url.pathname.endsWith(`/c_limit,w_${width}/f_auto,q_auto/${src}`),
    );
  }
  assert.ok(socialPortrait(src).endsWith("/f_jpg,q_auto/" + src));
  assert.equal(socialPortrait(), "/brand/wordmark.png");
});

test("unlisted paths, transformations and external URLs cannot enter portrait delivery", () => {
  const path = portraitPath("s01");
  assert.equal(portraitPath("constructor"), undefined);
  for (const src of [
    "https://res.cloudinary.com/other/image/upload/" + path,
    "//other.example/file",
    "/\\other.example/file",
    path + "?x=1",
    "v1/puaic/advisory/unapproved.jpg",
    "w_10/" + path,
  ]) {
    assert.throws(() => portraitLoader({ src, width: 192 }));
    assert.equal(isLocalPortrait(src), false);
    assert.equal(socialPortrait(src), "/brand/wordmark.png");
  }
  assert.equal(isLocalPortrait("/approved.png"), true);
  assert.throws(() => portraitLoader({ src: path, width: NaN }));
});
