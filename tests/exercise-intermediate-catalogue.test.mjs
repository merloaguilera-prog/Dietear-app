import test from 'node:test';
import assert from 'node:assert/strict';
import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS,validateIntermediatePlans} from '../lib/exercise-intermediate-catalogue.mjs';
test('30 distinct intermediate exercises with adaptations',()=>{
 assert.equal(INTERMEDIATE_EXERCISES.length,30);
 assert.equal(new Set(INTERMEDIATE_EXERCISES.map(x=>x.id)).size,30);
 assert.ok(INTERMEDIATE_EXERCISES.every(x=>x.instruction && x.adaptation && x.reviewStatus==='editorial-pending'));
});
test('nine plans have warmup, main block and cool-down with no duplicates',()=>{
 assert.equal(validateIntermediatePlans(),true);
 for(const mode of ['empezar','mantener','mejorar']) assert.equal(INTERMEDIATE_PLANS.filter(x=>x.mode===mode).length,3);
 for(const plan of INTERMEDIATE_PLANS) assert.deepEqual(plan.sections.map(x=>x.name),['calentamiento','principal','vuelta-calma']);
});

