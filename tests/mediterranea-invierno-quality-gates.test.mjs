import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url),'utf8'));
const files=['mediterranea-invierno-recetas-principales.json','mediterranea-invierno-recetas-desayunos-snacks.json'];
const recipes=files.flatMap(f=>read(f).recipes);
const allergens=new Set(['gluten','crustáceos','huevos','pescado','cacahuetes','soja','leche','frutos de cáscara','apio','mostaza','sésamo','dióxido de azufre y sulfitos','altramuces','moluscos']);
test('all 60 Mediterranean recipes provide usable portions, methods and review metadata',()=>{
 assert.equal(recipes.length,60);
 for(const r of recipes){
  assert.ok(/^med-inv-\d+-(desayuno|mediaManana|almuerzo|merienda|cena)$/.test(r.id),r.id);
  assert.equal(r.servings,1,r.id);
  assert.ok(Array.isArray(r.ingredients)&&r.ingredients.length>0,r.id);
  assert.ok(r.ingredients.every(i=>typeof i==='string'&&i.trim().length>4),r.id);
  assert.ok(typeof r.preparation==='string'&&r.preparation.trim().length>=20,r.id);
  assert.ok(Number.isInteger(r.minutes)&&r.minutes>0&&r.minutes<=180,r.id);
  assert.ok(Array.isArray(r.allergens),r.id);
  assert.ok(r.allergens.every(a=>allergens.has(a)),r.id);
  assert.equal(r.reviewStatus,'pending',r.id);
 }
});
test('draft nutrition and photos cannot silently masquerade as validated assets',()=>{
 for(const r of recipes){
  if(r.nutrition!==null){
   assert.ok(r.nutrition.source&&r.nutrition.source.length>8,r.id+' nutrition source');
   assert.ok(r.nutrition.reviewStatus==='reviewed',r.id+' nutrition review');
  }
  if(r.photo!==null){
   assert.ok(r.photo.url&&r.photo.license&&r.photo.attribution,r.id+' photo rights');
  }
 }
});
