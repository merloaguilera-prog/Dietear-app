import test from 'node:test';
import assert from 'node:assert/strict';
import {OPPOSITION_EVENT_LIBRARY,OPPOSITION_EVENT_PROFILES,validateOppositionEventProfiles} from '../lib/exercise-oppositions-events.mjs';
import {OPPOSITION_EXERCISES} from '../lib/exercise-oppositions-catalogue.mjs';
test('all physical-test categories have safety guidance and training references',()=>{
 assert.equal(OPPOSITION_EVENT_LIBRARY.length,12);
 assert.equal(validateOppositionEventProfiles(),true);
 const ids=new Set(OPPOSITION_EXERCISES.map(e=>e.id));
 for(const event of OPPOSITION_EVENT_LIBRARY){
  assert.ok(event.safety.length>20);
  assert.ok(event.training.every(id=>ids.has(id)),event.id);
 }
});
test('all four corps clearly require official verification',()=>{
 assert.equal(OPPOSITION_EVENT_PROFILES.length,4);
 assert.ok(OPPOSITION_EVENT_PROFILES.every(p=>p.status!=='verified'&&p.note.length>20));
});

