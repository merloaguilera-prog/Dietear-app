import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recipeFitsStyle,recipeHasRestriction} from '../lib/recipe-selection.mjs';
import {VEGETARIAN_MENU_DAYS,VEGETARIAN_MENU_FIELDS,vegetarianMenuDay} from '../lib/vegetarian-menu.mjs';
import {VEGAN_MENU_DAYS} from '../lib/vegan-menu.mjs';
const recipes=JSON.parse(readFileSync(new URL('../lib/recipes-expanded.json',import.meta.url),'utf8'));

test('twelve vegetarian idea days use 60 unique existing compatible recipes including all twenty own recipes',()=>{
 assert.equal(VEGETARIAN_MENU_DAYS.length,12);
 const ids=[],mains=[];
 for(let day=0;day<12;day++){
  const meals=vegetarianMenuDay(recipes,day);
  assert.deepEqual(meals.map(meal=>meal.field),VEGETARIAN_MENU_FIELDS.map(([field])=>field));
  for(const {field,recipe} of meals){
   assert.ok(recipe,day+' '+field);
   assert.ok(recipeFitsStyle(recipe,'Vegetariana'));
   assert.ok(recipe.mealTypes.includes(field));
   ids.push(recipe.id);
   if(field==='lunch'||field==='dinner')mains.push(recipe.id);
  }
 }
 assert.equal(ids.length,60);
 assert.equal(new Set(ids).size,60);
 assert.equal(mains.length,24);
 assert.equal(new Set(mains).size,24);
 assert.deepEqual(ids.filter(id=>id.startsWith('vegetariana-')).sort(),recipes.filter(r=>r.id.startsWith('vegetariana-')).map(r=>r.id).sort());
 const veganIds=new Set(VEGAN_MENU_DAYS.flatMap(day=>Object.values(day)));
 assert.ok(ids.every(id=>!veganIds.has(id)), 'vegetarian ideas do not repeat vegan rotation IDs');
 for(const day of [-1,12,1.5,'1',NaN])assert.deepEqual(vegetarianMenuDay(recipes,day),[]);
});

test('vegetarian menu respects exclusions and dislikes, rejects missing and invalid recipes and does not change data',()=>{
 const before=JSON.stringify(recipes);
 const restrictions=['leche','huevos','frutos secos','gluten','soja'],dislikes=['vegetariana-09'];
 for(let day=0;day<12;day++)for(const {recipe} of vegetarianMenuDay(recipes,day,{restrictions,dislikes})){
  if(recipe){assert.ok(!recipeHasRestriction(recipe,restrictions));assert.ok(!dislikes.includes(recipe.id));}
 }
 assert.equal(vegetarianMenuDay(recipes,0,{restrictions:['leche']})[0].recipe,null);
 assert.equal(vegetarianMenuDay(recipes,0,{dislikes})[2].recipe,null);
 assert.equal(vegetarianMenuDay(recipes,0,{restrictions:['huevos']})[4].recipe,null);
 assert.ok(vegetarianMenuDay([],0).every(meal=>meal.recipe===null));
 const modified=recipes.map(r=>r.id==='vegetariana-09'?{...r,ingredients:[['Pollo',100,'g']]}:r);
 assert.equal(vegetarianMenuDay(modified,0)[2].recipe,null);
 const wrongSlot=recipes.map(r=>r.id==='vegetariana-09'?{...r,mealTypes:['breakfast']}:r);
 assert.equal(vegetarianMenuDay(wrongSlot,0)[2].recipe,null);
 assert.equal(JSON.stringify(recipes),before);
});
