import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mealServings} from '../lib/week-plan.js';
import {recipeBookForStyle,recipeBookAudit,selectRecipeBook,RECIPE_BOOKS} from '../lib/recipe-books.mjs';
import {recipeStyle} from '../lib/recipe-selection.mjs';
const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const expanded=json('../lib/recipes-expanded.json');
const refs={...json('../docs/recetario-vegano-fuentes.json').reference,...json('../docs/recetario-vegetariano-fuentes.json').reference};
const source=readFileSync(new URL('../lib/recipes.js',import.meta.url),'utf8');
const code=source.replace(/import \{mealServings\}[^;]+;/,'const mealServings='+mealServings.toString()+';').replace(/import expandedRecipes[^;]+;/,'const expandedRecipes='+JSON.stringify(expanded)+';');
const {recipes}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('muscle collection has 20 distinct curated recipes with complete meal coverage and no automatic plan',()=>{
 const book=recipeBookForStyle('Ganancia muscular');
 assert.equal(recipeBookForStyle('Ganar músculo'),book);
 assert.equal(book.recipeIds.length,20);
 assert.ok(recipeBookAudit(book,recipes).meetsMinimum);
 const chosen=selectRecipeBook(recipes,book.name);
 assert.equal(chosen.length,20);
 assert.equal(chosen.filter(r=>r.editorialCollection==='muscle').length,8);
 assert.equal(recipeStyle(book.name).canPlan,false);
 for(const other of Object.values(RECIPE_BOOKS))assert.ok(!selectRecipeBook(recipes,other.name).some(r=>r.editorialCollection==='muscle'));
 assert.ok(!selectRecipeBook(recipes,'Rica en proteínas').some(r=>r.editorialCollection==='muscle'));
 assert.ok(!selectRecipeBook(recipes,'Rica en fibra').some(r=>r.editorialCollection==='muscle'));
});
test('new muscle recipes have documented amounts, allergens and reproducible estimates',()=>{
 for(const r of expanded.filter(r=>r.editorialCollection==='muscle')){
  assert.ok(r.minutes>0 && r.steps.length>=2 && Array.isArray(r.allergens));
  for(const [name,g,unit] of r.ingredients)assert.ok(refs[name]?.ndb&&g>0&&unit==='g',name);
  for(const [key,value] of Object.entries(r.nutrition)){
   if(r.ingredients.some(([name])=>!Number.isFinite(refs[name].nutrients[key]))){assert.equal(value,null,r.id+' '+key+' must remain unavailable');continue;}
   const sum=r.ingredients.reduce((s,[name,g])=>s+refs[name].nutrients[key]*g/100,0);
   assert.ok(Math.abs(value-sum)<=0.051,r.id+' '+key);
  }
  assert.ok(Number.isInteger(r.musclePhoto)&&r.nutrition.protein>0);
 }
 assert.ok(!selectRecipeBook(recipes,'Ganancia muscular',{restrictions:['leche','soja']}).some(r=>r.editorialCollection==='muscle'&&r.allergens.some(a=>['Leche','Soja'].includes(a))));
});
