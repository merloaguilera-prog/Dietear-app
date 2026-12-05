import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanDayPreview,mediterraneanPublishedDay} from '../lib/mediterranean-day-view.mjs';
const slots=['desayuno','mediaManana','almuerzo','merienda','cena'];

test('12 editorial day previews contain ordered meal cards without unreviewed claims',()=>{
 const ids=new Set();
 for(let day=1;day<=12;day++){
  const preview=mediterraneanDayPreview(day);
  assert.equal(preview.day,day);
  assert.equal(preview.editorialOnly,true);
  assert.deepEqual(preview.meals.map(meal=>meal.slot),slots);
  for(const meal of preview.meals){
   assert.ok(!ids.has(meal.id));ids.add(meal.id);
   assert.ok(meal.name&&meal.minutes>0);
   assert.equal(meal.ready,false);
   assert.ok(meal.issues.length>0);
   if(meal.issues.includes('nutrition-not-verified'))assert.equal(meal.nutrition,null);
   if(meal.issues.includes('allergens-not-reviewed'))assert.equal(meal.allergens,null);
   if(meal.issues.includes('photo-rights-not-verified'))assert.equal(meal.photo,null);
  }
  assert.equal(mediterraneanPublishedDay(day),null);
 }
 assert.equal(ids.size,60);
});

test('invalid Mediterranean days are rejected',()=>{
 for(const day of [-1,0,13,1.5,'1',null])assert.throws(()=>mediterraneanDayPreview(day),RangeError);
});
