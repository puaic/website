import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const canary = "redaction-canary";
function check(status, scope = "production", empty = false) {
  return spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
    global.fetch=async (url,init)=>{
      if (!init.headers.Authorization.startsWith("Basic ")) throw Error();
      if (url.endsWith("/ping"))return new Response(null,{status:200});
      if(url.includes("by_asset_folder?"))return Response.json({resources:[{}]});
      const query=JSON.parse(init.body);
      if(init.method!=="POST"||!query.expression.includes("asset_folder:puaic/*"))throw Error();
      return Response.json(${status}===200?{resources:${empty}?[]:[{asset_folder:"puaic/events",asset_id:"example",resource_type:"image",type:"upload"}]}:{error:{message:"Not allowed: "+process.env.MEDIA_SECRET}},{status:${status}});
    };
    await import("./scripts/check-media.mjs");
  `,
    ],
    {
      encoding: "utf8",
      env: {
        VERCEL_ENV: "production",
        MEDIA_SCOPE: scope,
        MEDIA_CLOUD: "jn5vu2qo",
        MEDIA_KEY: "synthetic",
        MEDIA_SECRET: canary,
      },
    },
  );
}

test("media release requires the correct environment and successful scoped search", () => {
  assert.equal(check(200).status, 0);
  assert.equal(check(200, "preview").status, 1);
  const hidden = check(200, "production", true);
  assert.equal(hidden.status, 1);
  assert.match(hidden.stderr, /HTTP 200 empty search, advisory 200 visible/);
  for (const code of [401, 403]) {
    const result = check(code);
    assert.equal(result.status, 1);
    assert.match(
      result.stderr,
      new RegExp("HTTP " + code + " access denied, ping 200"),
    );
    assert(!result.stderr.includes("redaction-canary"));
  }
});
