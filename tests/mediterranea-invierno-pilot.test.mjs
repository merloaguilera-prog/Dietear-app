import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url),'utf8'));
test('Mediterranean pilot has exactly one draft recipe for each of 60 meal slots',()=>{
 const menu=read('mediterranea-invierno-menu.json');
 const recipes=[...read('mediterranea-invierno-recetas-principales.json').recipes,...read('mediterranea-invierno-recetas-desayunos-snacks.json').recipes];
 const meals=menu.days.flatMap(d=>d.meals);
 assert.equal(menu.days.length,12);assert.equal(meals.length,60);assert.equal(recipes.length,60);
 const byId=new Map(recipes.map(r=>[r.id,r]));assert.equal(byId.size,60);
 for(const meal of meals){const r=byId.get(meal.id);assert.ok(r,meal.id);assert.equal(r.name,meal.name);assert.equal(r.slot,meal.slot);assert.ok(r.ingredients.length>0&&r.minutes>0&&r.preparation.length>0);assert.equal(r.reviewStatus,'pending');}
});
