import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mealServings} from '../lib/week-plan.js';
import {ingredientMatchesRestriction,recipeHasRestriction,mealMatchesRestrictions,buildRecipeWeek,recipeStyle,recipeFitsStyle} from '../lib/recipe-selection.mjs';
import {RECIPE_BOOKS,ADDITIONAL_RECIPE_BOOKS,selectRecipeBook,recipeBookAudit} from '../lib/recipe-books.mjs';

const source=readFileSync(new URL('../lib/recipes.js',import.meta.url),'utf8');
const expanded=readFileSync(new URL('../lib/recipes-expanded.json',import.meta.url),'utf8');
const code=source.replace(/import \{mealServings\}[^;]+;/,'const mealServings='+mealServings.toString()+';').replace(/import expandedRecipes[^;]+;/,'const expandedRecipes='+expanded+';');
const {recipes}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

test('catalogue has unique IDs and names, meaningful ingredients and preparation steps',()=>{
 assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);assert.equal(new Set(recipes.map(r=>r.name)).size,recipes.length);
 for(const r of recipes){assert.ok(r.name&&r.minutes>0&&r.mealTypes.length&&r.steps.length>=2,r.id);assert.ok(r.ingredients.every(i=>i[0]&&Number.isFinite(i[1])&&i[1]>0&&i[2]),r.id);}
});
test('every declared allergen excludes its own recipe and saved meals also inspect hidden ingredients',()=>{
 for(const recipe of recipes)for(const allergen of recipe.allergens??[])assert.equal(recipeHasRestriction(recipe,[allergen]),true,recipe.id+' '+allergen);
 const recipe=recipes.find(r=>r.id==='vegetariana-01');assert.ok(recipe);
 assert.equal(mealMatchesRestrictions(recipe.name,recipe,['Avena (gluten)']),true);
 assert.equal(mealMatchesRestrictions('Comida casera', {name:'Comida casera',ingredients:[['Aceite de oliva',10,'ml']],allergens:['Sésamo']},['sésamo']),true);
 assert.equal(mealMatchesRestrictions('Tostada con queso',null,['leche']),true);
 assert.equal(ingredientMatchesRestriction('Almidón de trigo etiquetado sin gluten','trigo'),true);
 assert.equal(ingredientMatchesRestriction('Almidón de trigo etiquetado sin gluten','gluten'),false);
 assert.equal(recipeHasRestriction({name:'Yogur sin lactosa',ingredients:[['Yogur sin lactosa',100,'g']],allergens:['Leche']},['lactosa']),false);
});
test('all twenty displayed books meet variety, and culinary menus fill twelve days without violating declared exclusions',()=>{
 for(const book of [...Object.values(RECIPE_BOOKS),...Object.values(ADDITIONAL_RECIPE_BOOKS)])assert.equal(recipeBookAudit({recipeIds:selectRecipeBook(recipes,book.name).map(r=>r.id)},recipes).meetsMinimum,true,book.name);
 const mealFields=['breakfast','midmorning1','lunch','snack1','dinner'].map(x=>[x]);
 const planner=Array.from({length:12},(_,i)=>({day:i+1}));
 for(const style of ['Equilibrada','Mediterránea','Mantenimiento','Vegana','Vegetariana','Sin gluten','Sin lactosa']){
  assert.equal(recipeStyle(style).canPlan,true);const days=buildRecipeWeek(planner,recipes,mealFields,{style});assert.equal(days.length,12);
  for(const day of days)for(const [field] of mealFields){const recipe=recipes.find(r=>r.name===day[field]);assert.ok(recipe,style+' '+field);assert.equal(recipeFitsStyle(recipe,style),true);}
 }
 for(const style of ['Diabética','Hipocalórica','Hiposódica','Keto','Ayuno intermitente','Dieta por puntos'])assert.equal(buildRecipeWeek(planner,recipes,mealFields,{style}),null);
});
