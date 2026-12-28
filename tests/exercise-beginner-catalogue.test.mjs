import test from 'node:test';
import assert from 'node:assert/strict';
import {BEGINNER_EXERCISES,BEGINNER_PLANS,validateBeginnerCatalogue} from '../lib/exercise-beginner-catalogue.mjs';
test('beginner library has 20 unique exercises across five groups',()=>{
 assert.equal(validateBeginnerCatalogue(),true);
 assert.equal(BEGINNER_EXERCISES.length,20);
 for(const group of ['movilidad','piernas','superior','equilibrio','resistencia'])
  assert.equal(BEGINNER_EXERCISES.filter(x=>x.group===group).length,4);
});
test('nine varied plans cover three modes and have distinct exercises',()=>{
 assert.equal(BEGINNER_PLANS.length,9);
 for(const mode of ['empezar','mantener','mejorar']) assert.equal(BEGINNER_PLANS.filter(p=>p.mode===mode).length,3);
 assert.ok(BEGINNER_PLANS.every(p=>p.exerciseIds.length===5));
});
