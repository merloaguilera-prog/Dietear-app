import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanEditorialQueue,mediterraneanRecipeStatus} from '../lib/mediterranean-editorial-queue.mjs';

test('every pending Mediterranean recipe hides unreviewed claims',()=>{
 const queue=mediterraneanEditorialQueue();
 assert.equal(queue.total,60);
 assert.equal(queue.ready+queue.pending,queue.total);
 for(const item of queue.items){
  assert.equal(item.ready,false);
  assert.ok(item.issues.length>0);
  if(item.issues.includes('allergens-not-reviewed'))assert.equal(item.allergens,null);
  if(item.issues.includes('nutrition-not-verified'))assert.equal(item.nutrition,null);
  if(item.issues.includes('photo-rights-not-verified'))assert.equal(item.photo,null);
  assert.deepEqual(mediterraneanRecipeStatus(item.id),item);
 }
});

test('unknown recipe identifiers cannot silently appear ready',()=>{
 assert.throws(()=>mediterraneanRecipeStatus('recipe-that-does-not-exist'),RangeError);
});
