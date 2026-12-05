import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanReleaseGate} from '../lib/mediterranean-release-gate.mjs';
test('Mediterranean pilot cannot be released while its recipes remain drafts',()=>{
 const result=mediterraneanReleaseGate();
 assert.equal(result.expectedRecipes,60);
 assert.equal(result.actualRecipes,60);
 assert.equal(result.publishable,false);
 assert.equal(result.status,'blocked');
 assert.ok(result.blockers.some(b=>b.problem==='editorial-and-source-approval-pending'));
 assert.ok(result.checkedFields.includes('photo-license-credit-source'));
});
