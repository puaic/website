import test from "node:test";
import assert from "node:assert/strict";
import {frameValues,portraitTransform} from "../lib/portrait-framing.ts";
test("Portrait transform preserves old rendering and clamps ordinary pan to zoom bounds",()=>{
 assert.equal(portraitTransform({}),undefined);
 assert.deepEqual(frameValues({photoZoom:150,photoPanX:-30,photoPanY:50}),{zoom:150,x:-25,y:25,limit:25});
 assert.equal(portraitTransform({photoZoom:200,photoPanX:-35,photoPanY:35}),"translate(-35%, 35%) scale(2)");
 assert.equal(portraitTransform({},true),"translate(0%, 22%) scale(1.3)");
});
