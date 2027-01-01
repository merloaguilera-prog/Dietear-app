import test from 'node:test';
import assert from 'node:assert/strict';
import {intermediateSessionPlan,intermediateReadinessAudit} from '../lib/exercise-intermediate-workouts.mjs';

test('all nine intermediate plans expose concrete durations, sets and rests',()=>{
 for(const mode of ['empezar','mantener','mejorar'])
  for(let n=1;n<=3;n++){
   const plan=intermediateSessionPlan('intermedio-'+mode+'-'+n);
   assert.ok(plan.totalSeconds>0);
   assert.equal(plan.inAdvertisedRange,true);
   assert.equal(plan.sections.length,3);
   for(const exercise of plan.sections.flatMap(s=>s.exercises)){
    assert.ok(exercise.sets>=1&&exercise.workSeconds>0&&exercise.restSeconds>=0);
    assert.equal(exercise.image,null);
    assert.equal(exercise.video,null);
   }
   assert.equal(intermediateReadinessAudit(plan.id).ready,false);
  }
});
test('mejorar requires review and never automatically increases time or sets compared with mantener',()=>{
 for(let n=1;n<=3;n++){
  const a=intermediateSessionPlan('intermedio-mantener-'+n);
  const b=intermediateSessionPlan('intermedio-mejorar-'+n);
  assert.equal(b.requiresReadinessCheck,true);
  assert.equal(b.totalSeconds,a.totalSeconds);
  assert.deepEqual(b.sections,a.sections);
 }
});
test('total time includes only work and inter-set rest and matches the stated rounding',()=>{
 for(const mode of ['empezar','mantener','mejorar'])for(let n=1;n<=3;n++){
  const p=intermediateSessionPlan('intermedio-'+mode+'-'+n);
  const expected=p.sections.flatMap(s=>s.exercises).reduce((sum,e)=>sum+e.sets*e.workSeconds+(e.sets-1)*e.restSeconds,0);
  assert.equal(p.totalSeconds,expected);
  assert.equal(p.calculatedMinutes,Math.round(expected/6)/10);
 }
});

