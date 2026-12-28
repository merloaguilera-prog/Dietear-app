import test from 'node:test';
import assert from 'node:assert/strict';
import {OPPOSITION_CORPS,OPPOSITION_EXERCISES,OPPOSITION_PLANS,validateOppositionPlans} from '../lib/exercise-oppositions-catalogue.mjs';
test('four corps, 24 distinct exercises, twelve plans with correct phases and durations',()=>{
 assert.equal(OPPOSITION_CORPS.length,4);
 assert.equal(OPPOSITION_EXERCISES.length,24);
 assert.equal(OPPOSITION_PLANS.length,12);
 assert.equal(validateOppositionPlans(),true);
 for(const corps of OPPOSITION_CORPS){
  assert.equal(OPPOSITION_PLANS.filter(p=>p.corps===corps.id).length,3);
  assert.equal(corps.officialRequirementsStatus,'not-verified');
 }
});
test('no unverified official marks or falsely reviewed images',()=>{
 assert.ok(OPPOSITION_EXERCISES.every(e=>e.mediaStatus==='image-pending'&&e.techniqueReview==='pending'));
 assert.ok(OPPOSITION_PLANS.every(p=>p.notice.includes('no simulacro oficial')));
});

