import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanPublicDayResponse} from '../lib/mediterranean-public-day-response.mjs';

test('all twelve public menu days remain blocked until fully reviewed',()=>{
 for(let day=1;day<=12;day++){
  const response=mediterraneanPublicDayResponse(day);
  assert.deepEqual(response,{ok:false,status:503,error:'menu-awaiting-verification',day,meals:[]});
  assert.doesNotMatch(JSON.stringify(response),/ingredient|nutrition|allergen|photo/i);
 }
});

test('invalid day input returns a predictable validation response',()=>{
 for(const day of [0,13,-1,1.5,'1',null,undefined]){
  assert.deepEqual(mediterraneanPublicDayResponse(day),{ok:false,status:400,error:'invalid-day',meals:[]});
 }
});
