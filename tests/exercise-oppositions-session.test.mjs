import test from 'node:test';
import assert from 'node:assert/strict';
import {createOppositionSession,advanceOppositionSession,oppositionSessionSummary} from '../lib/exercise-oppositions-session.mjs';

test('all opposition sessions start paused safely and contain scheduled work/rest',()=>{
 for(const corps of ['policia-nacional','policia-local','guardia-civil','bomberos'])
  for(const mode of ['empezar','mantener','mejorar']){
   const session=createOppositionSession(corps+'-'+mode);
   assert.equal(session.status,'ready');
   assert.ok(session.tasks.some(t=>t.type==='work'));
   assert.equal(oppositionSessionSummary(session).fullyCompleted,false);
  }
});
test('pause, resume and explicit completion never auto-complete a workout',()=>{
 let session=createOppositionSession('bomberos-empezar');
 session=advanceOppositionSession(session,{type:'start'});
 session=advanceOppositionSession(session,{type:'tick',seconds:12});
 session=advanceOppositionSession(session,{type:'pause'});
 const paused=advanceOppositionSession(session,{type:'tick',seconds:20});
 assert.equal(paused.elapsedSeconds,12);
 session=advanceOppositionSession(paused,{type:'resume'});
 session=advanceOppositionSession(session,{type:'complete-task'});
 assert.equal(session.completedTasks,1);
 assert.equal(oppositionSessionSummary(session).fullyCompleted,false);
 session=advanceOppositionSession(session,{type:'stop'});
 assert.equal(session.status,'stopped');
 assert.equal(advanceOppositionSession(session,{type:'complete-task'}).completedTasks,1);
});
test('invalid ticks are rejected',()=>{
 const s=advanceOppositionSession(createOppositionSession('policia-local-mantener'),{type:'start'});
 assert.throws(()=>advanceOppositionSession(s,{type:'tick',seconds:-1}),RangeError);
});

