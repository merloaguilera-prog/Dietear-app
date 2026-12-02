import test from 'node:test';
import assert from 'node:assert/strict';
import {intermediateSessionPlan,intermediateReadinessAudit} from '../lib/exercise-intermediate-workouts.mjs';

test('all nine intermediate plans expose concrete durations, sets and rests',()=>{
 for(const mode of ['empezar','mantener','mejorar'])
  for(let n=1;n<=3;n++){
   const plan=intermediateSessionPlan('intermedio-'+mode+'-'+n);
   assert.ok(plan.totalSeconds>0);
   assert.equal(plan.sections.length,3);
   for(const exercise of plan.sections.flatMap(s=>s.exercises)){
    assert.ok(exercise.sets>=1&&exercise.workSeconds>0&&exercise.restSeconds>=0);
    assert.equal(exercise.image,null);
    assert.equal(exercise.video,null);
   }
   assert.equal(intermediateReadinessAudit(plan.id).ready,false);
  }
});
test('progression adjusts exercise work',()=>{
 const a=intermediateSessionPlan('intermedio-empezar-1');
 const b=intermediateSessionPlan('intermedio-mejorar-1');
 assert.ok(b.totalSeconds>a.totalSeconds);
});
