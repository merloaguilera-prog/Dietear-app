import test from 'node:test';
import assert from 'node:assert/strict';
import {OPPOSITION_TECHNIQUE_GUIDES,oppositionTechniqueGuide} from '../lib/exercise-oppositions-technique-guides.mjs';

test('all twelve physical-test guides include three distinct steps and beginner alternatives',()=>{
 assert.equal(OPPOSITION_TECHNIQUE_GUIDES.length,12);
 for(const guide of OPPOSITION_TECHNIQUE_GUIDES){
  assert.equal(guide.steps.length,3);
  assert.ok(guide.steps.every(s=>s.length>30));
  assert.equal(new Set(guide.steps).size,3);
  assert.ok(guide.beginnerAdaptation.length>20);
  assert.ok(guide.equipment.length>0);
  assert.equal(guide.officialTechniqueVerified,false);
  assert.equal(guide.videoStatus,'pending');
 }
});
test('missing physical test is rejected',()=>{
 assert.equal(oppositionTechniqueGuide('natacion').id,'natacion');
 assert.throws(()=>oppositionTechniqueGuide('unknown'),RangeError);
});

