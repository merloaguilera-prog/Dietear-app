import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recipeBookForStyle,RECIPE_BOOKS,ADDITIONAL_RECIPE_BOOKS} from '../lib/recipe-books.mjs';
import {recipeStyle,buildRecipeWeek} from '../lib/recipe-selection.mjs';
import {dietGuide} from '../lib/diet-guides.mjs';
import {generalMenuStyle} from '../lib/general-menu-ideas.mjs';
const recipes=JSON.parse(readFileSync(new URL('../lib/recipes-expanded.json',import.meta.url),'utf8'));

test('visible style synonyms find their existing recipe books rather than duplicating them',()=>{
 for(const [alias,key] of [['Alta en proteína','proteinIdeas'],['Ganar músculo','muscleIdeas'],['Por puntos (equilibrada)','pointsIdeas']]){
  assert.equal(recipeBookForStyle(alias),ADDITIONAL_RECIPE_BOOKS[key]);
  assert.equal(recipeStyle(alias).canPlan,false);
  assert.equal(generalMenuStyle(alias),null);
  assert.ok(dietGuide(alias).length>70);
  assert.ok(!dietGuide(alias).startsWith('Este estilo de alimentación propone'));
 }
 assert.equal(recipeBookForStyle('Mantenimiento'),RECIPE_BOOKS.maintenance);
});
test('unvalidated weight loss, saturated-fat and cardiac programs never generate a generic automatic week',()=>{
 for(const style of ['Pérdida de grasa saludable','Baja en grasas saturadas','Coronaria','Cardíaca']){
  assert.equal(recipeStyle(style).canPlan,false,style);
  assert.equal(buildRecipeWeek([{day:'LUN',lunch:'comida guardada'}],recipes,[['lunch']],{style}),null,style);
  assert.equal(generalMenuStyle(style),null,style);
 }
 assert.match(dietGuide('Pérdida de grasa saludable'),/no genera dietas de restricción/i);
});
