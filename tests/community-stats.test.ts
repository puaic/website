import test from "node:test";
import assert from "node:assert/strict";
import {communityStatistics,defaultCommunityStats} from "../lib/community-stats";
import {validateContent} from "../lib/server/cms-schema";
test("community statistics accept separate rankings only with competition context",()=>{
 assert.equal(communityStatistics().followers,400);
 const content={title:"Home",slug:"home",communityStats:{...defaultCommunityStats,founded:2026,followers:420,globalRank:42,globalCompetition:"Example international contest",nationalRank:3,nationalCompetition:"Example national contest"}};
 assert.deepEqual(validateContent("home",content).communityStats,content.communityStats);
 assert.throws(()=>validateContent("home",{...content,communityStats:{...content.communityStats,globalCompetition:""}}));
 assert.throws(()=>validateContent("home",{...content,communityStats:{...content.communityStats,nationalRank:0}}));
 assert.throws(()=>validateContent("home",{...content,communityStats:{...content.communityStats,followers:-1}}));
 assert.throws(()=>validateContent("people",content));
});
