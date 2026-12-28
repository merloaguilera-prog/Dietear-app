import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateOppositionSchedule,oppositionReadinessAudit} from '../lib/exercise-oppositions-schedule.mjs';

test('all twelve sessions calculate work and rest without inventing target time',()=>{
 for(const corps of ['policia-nacional','policia-local','guardia-civil','bomberos'])
  for(const mode of ['empezar','mantener','mejorar']){
   const plan=calculateOppositionSchedule(corps+'-'+mode);
   assert.ok(plan.totalSeconds>0);
   assert.equal(plan.totalSeconds,plan.sections.reduce((sum,s)=>sum+s.exercises.reduce((n,e)=>n+e.totalSeconds,0),0));
   assert.ok(plan.sections.every(s=>s.exercises.every(e=>e.totalSeconds===e.totalWorkSeconds+e.totalRestSeconds)));
   const audit=oppositionReadinessAudit(plan.id);
   assert.equal(audit.ready,false);
   assert.ok(audit.missingMedia.length>0);
   assert.ok(audit.warnings.some(w=>w.includes('convocatoria')));
  }
});
test('rejects invalid estimated repetition tempo',()=>{
 assert.throws(()=>calculateOppositionSchedule('bomberos-empezar',{repTempoSeconds:0}),RangeError);
 assert.throws(()=>calculateOppositionSchedule('bomberos-empezar',{repTempoSeconds:30}),RangeError);
});

