import test from 'node:test';
import assert from 'node:assert/strict';
import {routineReference,routineReferenceCoverage} from '../lib/exercise-routine-references.mjs';
import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS} from '../lib/exercise-intermediate-catalogue.mjs';
import {ADVANCED_EXERCISES} from '../lib/exercise-advanced-catalogue.mjs';
import {intermediateSessionPlan} from '../lib/exercise-intermediate-workouts.mjs';
import {routineReleaseStatus} from '../lib/exercise-routine-release.mjs';
import {EXERCISE_GUIDES} from '../lib/exercise-foundation.mjs';
import {exerciseVideoFor,localDemoUrls} from '../lib/exercise-videos.mjs';

test('mapped draft references point only to existing guides and their own local demonstrations',()=>{
 for(const [level,exercises] of [['intermedio',INTERMEDIATE_EXERCISES],['avanzado',ADVANCED_EXERCISES]]){
  for(const exercise of exercises){
   const ref=routineReference(level,exercise.id);
   if(!ref)continue;
   assert.ok(EXERCISE_GUIDES.some(guide=>guide.id===ref.guideId));
   assert.deepEqual(ref.demo,localDemoUrls(exerciseVideoFor(ref.guideId)));
   assert.match(ref.demo.mp4,/^\/exercise-videos\/[a-z-]+\.mp4$/);
   assert.match(ref.demo.webm,/^\/exercise-videos\/[a-z-]+\.webm$/);
   assert.match(ref.source.url,/^https:\/\//);
   assert.equal(ref.reviewStatus,'editorial-pending');
  }
 }
});
test('different variants cannot be mislabelled as the planned movement',()=>{
 for(const [level,id] of [['avanzado','sentadilla-carga'],['avanzado','empuje-suelo'],['avanzado','flexion-inclinada'],['avanzado','puente-controlado'],['avanzado','caminata-viva'],['intermedio','zancada-atras'],['intermedio','apertura-pecho']]){
  assert.equal(routineReference(level,id).kind,'alternative');
  assert.match(routineReference(level,id).label,/no del movimiento/);
 }
 assert.equal(routineReference('intermedio','movilidad-tobillos').guideId,'tobillos-sentada');
 assert.equal(routineReference('avanzado','bisagra-carga'),null);
 assert.equal(routineReference('intermedio','__proto__'),null);
 assert.equal(routineReference('constructor','sentadilla'),null);
});
test('real coverage distinguishes base-gesture references, alternatives and missing demonstrations without releasing plans',()=>{
 assert.deepEqual(routineReferenceCoverage('intermedio',INTERMEDIATE_EXERCISES),{technique:9,alternative:3,missing:18,total:30});
 assert.deepEqual(routineReferenceCoverage('avanzado',ADVANCED_EXERCISES),{technique:1,alternative:5,missing:14,total:20});
 for(const level of ['intermedio','avanzado'])assert.equal(routineReleaseStatus(level).ready,false);
 assert.equal(routineReleaseStatus('avanzado').referenceCoverage.technique,1);
});
test('draft session carries the correct reference without mistaking it for approved media',()=>{
 for(const plan of INTERMEDIATE_PLANS){
  const session=intermediateSessionPlan(plan.id);
  for(const exercise of session.sections.flatMap(s=>s.exercises)){
   assert.deepEqual(exercise.reference,routineReference('intermedio',exercise.id));
   assert.equal(exercise.video,null);
   assert.equal(exercise.techniqueReview,'editorial-pending');
  }
 }
});
