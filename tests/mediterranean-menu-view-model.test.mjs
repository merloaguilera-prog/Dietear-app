import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanMenuView} from '../lib/mediterranean-menu-view-model.mjs';

test('public Mediterranean menu fails closed before content verification',()=>{
 for(const day of [1,6,12]){
  const view=mediterraneanMenuView({day});
  assert.equal(view.status,'unavailable');
  assert.equal(view.publishable,false);
  assert.deepEqual(view.meals,[]);
 }
});

test('editorial menu can preview five ordered meals for every day',()=>{
 for(let day=1;day<=12;day++){
  const view=mediterraneanMenuView({day,mode:'editorial'});
  assert.equal(view.status,'editorial-preview');
  assert.equal(view.meals.length,5);
  assert.deepEqual(view.meals.map(x=>x.slot),view.slots);
  assert.equal(view.publishable,false);
 }
});

test('unknown menu mode is rejected',()=>{
 assert.throws(()=>mediterraneanMenuView({mode:'unknown'}),RangeError);
});
