import test from "node:test";
import assert from "node:assert/strict";
import {sessionOption,seriesFee,sessionLeft,seriesLeft,countSelections} from "../lib/event-series.ts";
import {foundationSessions as sessions} from "../lib/foundation-sessions.ts";
test("series individual fee and full-bundle fee are deterministic",()=>{
 const picks=sessions.map(sessionOption);
 assert.equal(seriesFee(sessions,[picks[0]],200),50);
 assert.equal(seriesFee(sessions,picks.slice(0,4),200),200);
 assert.equal(seriesFee(sessions,picks,200),200);
 assert.equal(seriesFee(sessions,[picks[0],picks[0]],200),50);
 assert.equal(seriesLeft(sessions),150);
 const used=countSelections([picks,[picks[0]]]);
 assert.equal(used[sessions[0].id],2);
 assert.equal(sessionLeft(sessions[0],used),28);
 assert.equal(seriesLeft(sessions,used),144);
});
