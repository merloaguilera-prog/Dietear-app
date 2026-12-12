import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanPublicCatalog,mediterraneanInternalReviewCards} from '../lib/mediterranean-catalog-adapter.mjs';

test('draft Mediterranean recipes cannot leak into the public catalog',()=>{
 const catalog=mediterraneanPublicCatalog();
 assert.equal(catalog.total,60);
 assert.equal(catalog.status,'not-published');
 assert.equal(catalog.published,0);
 assert.deepEqual(catalog.recipes,[]);
});

test('internal review cards expose issues but not unreviewed claims',()=>{
 const cards=mediterraneanInternalReviewCards();
 assert.equal(cards.length,60);
 for(const card of cards){
  assert.equal(card.ready,false);
  assert.ok(card.issues.length>0);
  if(card.issues.includes('nutrition-not-verified'))assert.equal(card.nutrition,null);
  if(card.issues.includes('allergens-not-reviewed'))assert.equal(card.allergens,null);
  if(card.issues.includes('photo-rights-not-verified'))assert.equal(card.photo,null);
 }
});
