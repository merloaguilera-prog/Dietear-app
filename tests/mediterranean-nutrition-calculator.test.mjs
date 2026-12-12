import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateRecipeNutrition} from '../lib/mediterranean-nutrition-calculator.mjs';
// Synthetic test fixtures, not food composition data.
const row={kcal:100,protein:10,carbohydrate:5,fat:2,fiber:1,source:'synthetic test fixture'};
test('scales sourced nutrient rows by edible grams',()=>{
 const result=calculateRecipeNutrition(['Alimento 50 g','Alimento 150 g'],{alimento:row});
 assert.equal(result.complete,true);assert.equal(result.nutrition.kcal,200);assert.equal(result.nutrition.protein,20);assert.equal(result.sources.length,1);
});
test('unknown or unsourced ingredients prevent misleading totals',()=>{
 for(const rows of [{},{alimento:{...row,source:''}},{alimento:{...row,fiber:null}}])assert.equal(calculateRecipeNutrition(['Alimento 50 g'],rows).nutrition,null);
 assert.equal(calculateRecipeNutrition(['Huevo 1 unidad'],{huevo:row}).complete,false);
 assert.equal(calculateRecipeNutrition(['Huevo 1 unidad'],{huevo:row},{eggGrams:50}).nutrition.kcal,50);
});

test('normalizes uppercase units and surrounding whitespace without losing ingredient weights',()=>{
 assert.equal(calculateRecipeNutrition(['  Alimento 50 G  '],{alimento:row}).nutrition.kcal,50);
 assert.equal(calculateRecipeNutrition(['Huevo 1 UNIDAD'],{huevo:row},{eggGrams:50}).nutrition.kcal,50);
});
test('malformed ingredient entries cannot crash calculation or yield partial totals',()=>{
 const result=calculateRecipeNutrition(['Alimento 50 g',null,42],{alimento:row});
 assert.equal(result.complete,false);assert.equal(result.nutrition,null);assert.deepEqual(result.missing,[null,42]);
});

test('sodium is scaled in milligrams and missing sodium remains unknown',()=>{
 const rows={alimento:{...row,sodiumMg:120},otro:{...row,sodiumMg:0}};
 assert.equal(calculateRecipeNutrition(['Alimento 50 g','Otro 100 g'],rows).nutrition.sodiumMg,60);
 assert.equal(calculateRecipeNutrition(['Otro 100 g'],rows).nutrition.sodiumMg,0);
 for(const sodiumMg of [null,undefined,-1,NaN]){
  const result=calculateRecipeNutrition(['Alimento 50 g'],{alimento:{...row,sodiumMg}});
  assert.equal(result.complete,true);assert.equal(result.nutrition.sodiumMg,null);
 }
});

test('invalid recipe or source collections fail closed',()=>{
 for(const ingredients of [null,undefined,{},'Alimento 50 g']){
  const result=calculateRecipeNutrition(ingredients,{alimento:row});
  assert.equal(result.complete,false);assert.equal(result.nutrition,null);
 }
 for(const rows of [null,undefined,[],42]){
  const result=calculateRecipeNutrition(['Alimento 50 g'],rows);
  assert.equal(result.complete,false);assert.equal(result.nutrition,null);
 }
});
