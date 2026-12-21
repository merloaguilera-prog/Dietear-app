import test from 'node:test';
import assert from 'node:assert/strict';
import {MOBILITY_ROUTINES,seatedRoutine,seatedSessionReducer,emptySeatedSession} from '../lib/seated-routine.mjs';

for (const [routine, expected] of Object.entries({
 completa:['movilidad-sentada','tobillos-sentada','apertura-pecho'],
 superior:['movilidad-sentada','apertura-pecho'],
 tobillos:['tobillos-sentada'],
 piernas:['tobillos-sentada','talones-sentada','rodilla-sentada','marcha-cadera'],
 variada:['movilidad-sentada','tobillos-sentada','rodilla-sentada','marcha-cadera','giro-sentado','apertura-pecho'],
})) {
 test(MOBILITY_ROUTINES[routine]+' conserva las pausas y finaliza en el último paso',()=>{
  const stages=seatedRoutine({},routine);
  assert.deepEqual(stages.map(stage=>stage.id),['preparacion',...expected,'vuelta-calma']);
  let state=emptySeatedSession();
  let now=0;
  const send=type=>state=seatedSessionReducer(state,{type,routine,now:++now,plan:{restSeconds:30}});
  send('start');send('next');
  for(const id of expected){
   assert.equal(stages[state.step].id,id);
   send('next');assert.equal(state.phase,'rest');
   send('pause');send('resume');
   send('next');assert.equal(state.phase,'movement');
  }
  assert.equal(stages[state.step].id,'vuelta-calma');
  send('next');assert.equal(state.status,'finished');
 });
}
