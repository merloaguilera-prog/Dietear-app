import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanEditorialQueue,mediterraneanRecipeStatus} from '../lib/mediterranean-editorial-queue.mjs';
test('all 60 Mediterranean recipes remain in editorial queue until verified',()=>{
 const queue=mediterraneanEditorialQueue();
 assert.equal(queue.total,60);
 assert.equal(queue.ready+queue.pending,60);
 assert.equal(queue.items.length,queue.pending);
 assert.ok(queue.items.every(item=>item.issues.length>0));
});
test('unverified nutrition and photographs are never presented as validated',()=>{
 const r=mediterraneanRecipeStatus('med-inv-1-desayuno');
 assert.equal(r.nutrition,null);
 assert.equal(r.photo,null);
 assert.equal(r.ready,false);
 assert.ok(r.issues.includes('nutrition-not-verified'));
 assert.ok(r.issues.includes('photo-rights-not-verified'));
 assert.throws(()=>mediterraneanRecipeStatus('invalid'),RangeError);
});
