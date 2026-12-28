import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recipeFitsStyle,recipeHasRestriction} from '../lib/recipe-selection.mjs';
import {VEGAN_MENU_DAYS,VEGAN_MENU_FIELDS,veganMenuDay} from '../lib/vegan-menu.mjs';
const recipes=JSON.parse(readFileSync(new URL('../lib/recipes-expanded.json',import.meta.url),'utf8'));

test('twelve vegan idea days use 60 existing compatible meal slots and 24 distinct mains',()=>{
 assert.equal(VEGAN_MENU_DAYS.length,12);
 const mains=[];
 for(let day=0;day<12;day++){
  const meals=veganMenuDay(recipes,day);
  assert.equal(meals.length,5);
  assert.deepEqual(meals.map(meal=>meal.field),VEGAN_MENU_FIELDS.map(([field])=>field));
  for(const {field,recipe} of meals){
   assert.ok(recipe,day+' '+field);
   assert.ok(recipeFitsStyle(recipe,'Vegana'));
   assert.ok(recipe.mealTypes.includes(field));
   if(field==='lunch'||field==='dinner')mains.push(recipe.id);
  }
 }
 assert.equal(new Set(mains).size,24);
 assert.equal(veganMenuDay(recipes,-1).length,0);
 assert.equal(veganMenuDay(recipes,12).length,0);
});
test('menu does not suggest excluded, disliked, missing or incompatible recipes and never modifies catalogue',()=>{
 const before=JSON.stringify(recipes);
 for(let day=0;day<12;day++){
  const restrictions=['soja','frutos secos','gluten'],dislikes=['vegana-09'];
  for(const {field,recipe} of veganMenuDay(recipes,day,{restrictions,dislikes})){
   if(recipe){assert.ok(!recipeHasRestriction(recipe,restrictions));assert.ok(!dislikes.includes(recipe.id));}
  }
 }
 assert.equal(veganMenuDay(recipes,0,{dislikes:['vegana-09']}).find(meal=>meal.field==='lunch').recipe,null);
 assert.equal(veganMenuDay(recipes,0,{restrictions:['nueces']})[0].recipe,null);
 assert.ok(veganMenuDay([],0).every(meal=>meal.recipe===null));
 const modified=recipes.map(r=>r.id==='vegana-01'?{...r,ingredients:[['Leche',100,'g']]}:r);
 assert.equal(veganMenuDay(modified,0)[0].recipe,null);
 assert.equal(JSON.stringify(recipes),before);
});
