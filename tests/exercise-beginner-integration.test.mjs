import test from 'node:test';
import assert from 'node:assert/strict';
import {EXERCISE_GUIDES} from '../lib/exercise-foundation.mjs';
import {createBeginnerSession,advanceBeginnerSession,beginnerSessionView} from '../lib/exercise-beginner-view.mjs';

test('initial routines use existing guide technique and media references without changing their IDs',()=>{
 for(const mode of ['empezar','mantener','mejorar'])for(let n=1;n<=3;n++){
  let session=createBeginnerSession('inicial-'+mode+'-'+n);session=advanceBeginnerSession(session,'start');
  for(let i=0;i<5;i++){
   const view=beginnerSessionView(session), exercise=view.exercise;
   if(exercise.sourceGuideId){
    const guide=EXERCISE_GUIDES.find(g=>g.id===exercise.sourceGuideId);
    assert.ok(guide);assert.deepEqual(exercise.steps,guide.steps);assert.equal(exercise.equipment,guide.equipment);assert.equal(exercise.adaptation,guide.adaptations.join(' '));
   }
   session=advanceBeginnerSession(session,'complete');
   if(i<4)session=advanceBeginnerSession(session,'next');
  }
  assert.equal(session.phase,'finished');
 }
});
test('stopping an initial session does not automatically add completed steps',()=>{
 let session=createBeginnerSession('inicial-empezar-1');session=advanceBeginnerSession(session,'start');session=advanceBeginnerSession(session,'stop');
 assert.equal(beginnerSessionView(session).progress.completed,0);
 assert.equal(session.phase,'finished');
});
