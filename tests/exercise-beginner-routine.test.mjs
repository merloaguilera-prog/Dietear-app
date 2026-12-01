import test from 'node:test';
import assert from 'node:assert/strict';
import {BEGINNER_ROUTINE,beginnerRoutineGuides,beginnerRoutineSettings} from '../lib/exercise-beginner-routine.mjs';
test('beginner routine references existing initial-level guides in three phases',()=>{
 const items=beginnerRoutineGuides();
 assert.equal(items.length,5);
 assert.equal(BEGINNER_ROUTINE.sections.length,3);
 assert.equal(new Set(items.map(item=>item.guide.id)).size,items.length);
 assert.ok(items.every(item=>item.guide.levels.includes('inicial')));
});
test('beginner routine validates manually chosen repetitions and rests',()=>{
 assert.deepEqual(beginnerRoutineSettings(),{repetitions:3,restSeconds:60});
 assert.deepEqual(beginnerRoutineSettings({repetitions:1,restSeconds:120}),{repetitions:1,restSeconds:120});
 assert.throws(()=>beginnerRoutineSettings({repetitions:100}),RangeError);
 assert.throws(()=>beginnerRoutineSettings({restSeconds:0}),RangeError);
});
