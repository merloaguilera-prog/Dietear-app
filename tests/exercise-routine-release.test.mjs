import test from 'node:test';
import assert from 'node:assert/strict';
import {auditRoutineStructure,routineReleaseStatus} from '../lib/exercise-routine-release.mjs';
import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS} from '../lib/exercise-intermediate-catalogue.mjs';
import {ADVANCED_EXERCISES,ADVANCED_ROUTINES} from '../lib/exercise-advanced-catalogue.mjs';

test('all 18 draft routines have valid structure, but none is authorized for release',()=>{
 for(const [level,count] of [['intermedio',30],['avanzado',20]]){
  const report=routineReleaseStatus(level);
  assert.deepEqual(report.technicalErrors,[]);
  assert.equal(report.exerciseCount,count);
  assert.equal(report.planCount,9);
  assert.equal(report.pendingExerciseCount,count);
  assert.equal(report.ready,false);
  assert.ok(report.blockers.length>0);
 }
 assert.equal(routineReleaseStatus('otro').ready,false);
});
test('phase audit catches warmup movement misplaced in main block',()=>{
 const plans=structuredClone(INTERMEDIATE_PLANS);
 const p=plans[0];
 const first=p.sections[0].exerciseIds[0];
 p.sections[0].exerciseIds.splice(0,1);
 p.sections[1].exerciseIds.push(first);
 assert.ok(auditRoutineStructure('intermedio',INTERMEDIATE_EXERCISES,plans).some(e=>e.includes('wrong phase')));
});
test('phase audit catches duplicate and unknown references, and a missing assessment gate',()=>{
 const plans=structuredClone(ADVANCED_ROUTINES);
 const plan=plans.find(p=>p.mode==='mejorar');
 plan.requiresReadinessCheck=false;
 plan.sections[1].exerciseIds.push(plan.sections[1].exerciseIds[0],'unknown-test-id');
 const errors=auditRoutineStructure('avanzado',ADVANCED_EXERCISES,plans);
 for(const expected of ['repeated exercise','unknown exercise','invalid readiness requirement'])assert.ok(errors.some(e=>e.includes(expected)),expected);
});
test('malformed input is rejected rather than approved',()=>{
 assert.ok(auditRoutineStructure('avanzado',null,[]).length);
 const plans=structuredClone(ADVANCED_ROUTINES);
 plans[0].sections=null;
 assert.ok(auditRoutineStructure('avanzado',ADVANCED_EXERCISES,plans).some(e=>e.includes('invalid phase order')));
});
