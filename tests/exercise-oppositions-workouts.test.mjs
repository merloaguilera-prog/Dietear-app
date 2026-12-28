import test from 'node:test';
import assert from 'node:assert/strict';
import {oppositionExerciseDose,oppositionWorkout,oppositionMediaChecklist} from '../lib/exercise-oppositions-workouts.mjs';

test('all twelve opposition sessions have concrete work/rest and no fabricated official marks',()=>{
 for(const corps of ['policia-nacional','policia-local','guardia-civil','bomberos'])
  for(const mode of ['empezar','mantener','mejorar']){
   const plan=oppositionWorkout(corps+'-'+mode);
   assert.equal(plan.officialStandardsVerified,false);
   assert.equal(plan.sections.length,3);
   for(const exercise of plan.sections.flatMap(s=>s.exercises)){
    assert.ok(exercise.dose.sets>=1);
    assert.ok(exercise.dose.restSeconds>=0);
    assert.ok(exercise.dose.repetitions>0||exercise.dose.workSeconds>0);
    assert.equal(exercise.image,null);
    assert.equal(exercise.video,null);
   }
  }
});
test('strength repetitions and cardio seconds differ by progression mode',()=>{
 assert.ok(oppositionExerciseDose('sentadilla-controlada','mejorar').repetitions>oppositionExerciseDose('sentadilla-controlada','empezar').repetitions);
 assert.ok(oppositionExerciseDose('carrera-continua','mejorar').workSeconds>oppositionExerciseDose('carrera-continua','empezar').workSeconds);
});
test('24 media tasks remain visibly pending',()=>{
 const media=oppositionMediaChecklist();
 assert.equal(media.length,24);
 assert.ok(media.every(x=>x.imageRequired&&x.videoRequired&&!x.imageReady&&!x.videoReady));
});

