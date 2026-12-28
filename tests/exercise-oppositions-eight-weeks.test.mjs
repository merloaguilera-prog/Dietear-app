import test from 'node:test';
import assert from 'node:assert/strict';
import {oppositionEightWeekProgramme} from '../lib/exercise-oppositions-eight-weeks.mjs';

test('all corps have eight progressive weeks and explicit recovery days',()=>{
 for(const corps of ['policia-nacional','policia-local','guardia-civil','bomberos']){
  const weeks=oppositionEightWeekProgramme(corps,{startingLevel:'empezar',weeklyDays:3});
  assert.equal(weeks.length,8);
  assert.ok(weeks.every(w=>w.sessions.length===3&&w.restDays.length===4));
  assert.ok(weeks.every(w=>w.verifiedOfficialProgramme===false));
  assert.equal(weeks[3].phase,'descarga');
 }
});
test('frequency and level are validated and change training time',()=>{
 const a=oppositionEightWeekProgramme('bomberos',{startingLevel:'empezar',weeklyDays:2});
 const b=oppositionEightWeekProgramme('bomberos',{startingLevel:'mejorar',weeklyDays:4});
 assert.ok(a[0].sessions[0].minutes<b[0].sessions[0].minutes);
 assert.equal(a[0].sessions.length,2);
 assert.throws(()=>oppositionEightWeekProgramme('bomberos',{weeklyDays:7}),RangeError);
});

