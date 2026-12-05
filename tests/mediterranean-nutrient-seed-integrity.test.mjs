import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const seed=JSON.parse(readFileSync(new URL('../docs/mediterranea-nutrient-source-seed.json',import.meta.url),'utf8'));

test('nutrition source seed remains a draft until primary sources are checked',()=>{
 assert.equal(seed.status,'draft-source-crosscheck-pending');
 assert.ok(Array.isArray(seed.ingredients)&&seed.ingredients.length>0);
});

test('nutrition source records have unique traceable identifiers and plausible nonnegative values',()=>{
 const ids=new Set(),names=new Set();
 for(const row of seed.ingredients){
  assert.ok(Number.isSafeInteger(row.fdcId)&&row.fdcId>0);
  assert.equal(row.sourceUrl,`https://fdc.nal.usda.gov/food-details/${row.fdcId}/nutrients`);
  assert.ok(typeof row.name==='string'&&row.name.trim());
  assert.ok(!ids.has(row.fdcId),'duplicate FDC ID');
  assert.ok(!names.has(row.name.trim().toLowerCase()),'duplicate ingredient name');
  ids.add(row.fdcId);names.add(row.name.trim().toLowerCase());
  for(const field of ['kcal','proteinG','carbsG','fatG','fiberG','sodiumMg']){
   assert.ok(typeof row[field]==='number'&&Number.isFinite(row[field])&&row[field]>=0,`${row.name}: invalid ${field}`);
  }
  assert.ok(row.proteinG<=100&&row.carbsG<=100&&row.fatG<=100&&row.fiberG<=100);
 }
});
