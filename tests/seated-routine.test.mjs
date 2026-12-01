import test from 'node:test';
import assert from 'node:assert/strict';
import {mobilityPlan,seatedRoutine,emptySeatedSession,seatedSessionReducer,mobilityMinutes} from '../lib/seated-routine.mjs';
import {sanitizeSavedState} from '../lib/state-validation.js';

test('a seated session never requires standing, the floor, resistance or an unsupported guide',()=>{
 const stages=seatedRoutine({repetitions:1,restSeconds:120});
 assert.equal(stages[0].kind,'preparation');assert.equal(stages.at(-1).kind,'recovery');
 for(const stage of stages.filter(item=>item.kind==='movement')){
  assert.deepEqual(stage.positions,['sentado']);assert.deepEqual(stage.levels.includes('suave'),true);
  assert.match(stage.equipment,/silla/i);assert.ok(stage.steps.length>=3);assert.ok(stage.adaptations.length);
  assert.match(stage.amount,/^1 /);
 }
});

test('corrupt plans recover bounded settings and deduplicated days without changing other history',()=>{
 const history=[{id:'old',date:'2026-11-30T12:00:00Z',type:'actividad',value:8,label:'Caminar'}];
 const source={profile:{name:'Anterior',exerciseLevel:'intermedio',mobilityPlan:{repetitions:999,restSeconds:-1,days:[4,0,4,'2',-1,8,null]}},history};
 const clean=sanitizeSavedState(source);
 assert.deepEqual(clean.profile.mobilityPlan,{repetitions:2,restSeconds:60,days:[0,4]});
 assert.equal(clean.profile.exerciseLevel,'intermedio');assert.deepEqual(clean.history,history);
 assert.equal(source.profile.mobilityPlan.repetitions,999);assert.equal(source.profile.mobilityPlan.days.length,7);
 assert.deepEqual(mobilityPlan(null),{repetitions:2,restSeconds:60,days:[]});
 assert.deepEqual(sanitizeSavedState({profile:{name:'Sin plan'}}).profile,{name:'Sin plan'});
});

test('pausing freezes rest across long background intervals and resuming never skips movements',()=>{
 let state=emptySeatedSession();
 const send=(type,now)=>state=seatedSessionReducer(state,{type,now,plan:{restSeconds:60}});
 send('start',1000);send('next',2000);assert.equal(state.step,1);
 send('next',3000);assert.equal(state.phase,'rest');
 send('pause',13000);assert.equal(state.restMs,50000);
 send('tick',600000);assert.equal(state.restMs,50000);assert.equal(state.status,'paused');
 send('resume',700000);send('tick',701000);assert.equal(state.restMs,49000);
 send('tick',900000);assert.equal(state.restMs,0);assert.equal(state.step,1);assert.equal(state.phase,'rest');
 send('extend',900100);assert.equal(state.restMs,30000);
 send('next',900200);assert.equal(state.step,2);assert.equal(state.phase,'movement');
});

test('backward clocks never extend rest and finishing cannot create or restart a session',()=>{
 let state=emptySeatedSession();
 for(const action of [{type:'start',now:100},{type:'next',now:200},{type:'next',now:300},{type:'tick',now:200}])state=seatedSessionReducer(state,action);
 assert.equal(state.restMs,60000);assert.equal(state.lastAt,300);
 state=seatedSessionReducer(state,{type:'finish',now:400});assert.equal(state.status,'finished');
 for(const type of ['next','tick','resume','start','extend'])assert.deepEqual(seatedSessionReducer(state,{type,now:10000}),state);
 assert.equal('history' in state,false);assert.equal('minutes' in state,false);
});

test('recorded minutes require explicit valid input, including a Spanish decimal comma',()=>{
 for(const value of ['', ' ', '-3', '0', '0,49', '61', 'Infinity', '3 min', '1e1', null, 2])assert.equal(mobilityMinutes(value),null,String(value));
 assert.equal(mobilityMinutes('3,5'),3.5);assert.equal(mobilityMinutes(' 0.5 '),.5);assert.equal(mobilityMinutes('60'),60);
});
