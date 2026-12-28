import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recipeBookForStyle,recipeBookAudit,selectRecipeBook,RECIPE_BOOKS} from '../lib/recipe-books.mjs';
import {recipeStyle} from '../lib/recipe-selection.mjs';
const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const recipes=json('../lib/recipes-expanded.json');
const refs={...json('../docs/recetario-vegano-fuentes.json').reference,...json('../docs/recetario-vegetariano-fuentes.json').reference};
test('fiber collection has 20 distinct selected recipes including eight new editorial entries',()=>{
 const book=recipeBookForStyle('Rica en fibra');
 assert.equal(book.recipeIds.length,20);
 assert.ok(recipeBookAudit(book,recipes).meetsMinimum);
 const selected=selectRecipeBook(recipes,book.name);
 assert.equal(selected.length,20);
 assert.equal(selected.filter(r=>r.editorialCollection==='fiber').length,8);
 assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 assert.equal(new Set(recipes.map(r=>r.name.toLowerCase())).size,recipes.length);
 assert.equal(recipeStyle(book.name).canPlan,false);
 for(const other of Object.values(RECIPE_BOOKS)) assert.ok(!selectRecipeBook(recipes,other.name).some(r=>r.editorialCollection==='fiber'));
});
test('new fiber dishes have real portions, steps, declared allergens and reproducible estimates',()=>{
 for(const r of recipes.filter(r=>r.editorialCollection==='fiber')){
  assert.ok(r.minutes>0 && r.steps.length>=2 && Array.isArray(r.allergens));
  for(const [name,g,unit] of r.ingredients)assert.ok(refs[name]?.ndb&&g>0&&unit==='g',name);
  for(const [key,value] of Object.entries(r.nutrition)){
   const sum=r.ingredients.reduce((s,[name,g])=>s+refs[name].nutrients[key]*g/100,0);
   assert.ok(Math.abs(value-sum)<=0.051,r.id+' '+key);
  }
  assert.ok(r.nutrition.fiber>0);
  assert.ok(!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto),'no false photograph attribution');
 }
 assert.ok(!selectRecipeBook(recipes,'Rica en fibra',{restrictions:['leche']}).some(r=>r.editorialCollection==='fiber'&&r.allergens.includes('Leche')));
});
