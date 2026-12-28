import test from 'node:test';
import assert from 'node:assert/strict';
import {recipeStyle,buildRecipeWeek} from '../lib/recipe-selection.mjs';

const planner=[{day:'LUN',lunch:'comida guardada',mealServings:{lunch:2},people:2}];
const recipes=[
 {id:'a',name:'Pollo con arroz',ingredients:[['Pollo',100,'g'],['Arroz',100,'g']],mealTypes:['lunch']},
 {id:'b',name:'Garbanzos con tomate',ingredients:[['Garbanzos',100,'g'],['Tomate',100,'g']],mealTypes:['lunch']},
 {id:'c',name:'Pescado con patata',ingredients:[['Merluza',100,'g'],['Patata',100,'g']],mealTypes:['lunch']}
];
const fields=[['lunch']];
test('custom week requires at least one actual exclusion; saved agenda is not mutated',()=>{
 const original=JSON.stringify(planner);
 for(const restrictions of [[],[' '],[' , ; \n ']]) assert.equal(buildRecipeWeek(planner,recipes,fields,{style:'Sin alimento X',restrictions}),null);
 assert.equal(JSON.stringify(planner),original);
 const proposed=buildRecipeWeek(planner,recipes,fields,{style:' SIN ALIMENTO X ',restrictions:['pollo; pescado']});
 assert.equal(proposed[0].lunch,'Garbanzos con tomate');
 assert.equal(proposed[0].people,2);
 assert.equal(JSON.stringify(planner),original);
});
test('unknown or composite restricted styles never silently generate a generic week',()=>{
 for(const style of ['Desconocida','Dieta nueva','Alergia al cacahuete','Vegana hipocalórica','Vegetariana keto','Sin gluten y diabética','Sin azúcar añadido','Cardíaca']){
  assert.equal(recipeStyle(style).canPlan,false,style);
  assert.equal(buildRecipeWeek(planner,recipes,fields,{style}),null,style);
 }
});
test('existing explicitly general routes still offer recipes',()=>{
 for(const style of ['','Equilibrada','Equilibrada diaria','Mediterránea','Mediterránea fácil','Mantenimiento','Económica','Semana rápida','Dieta nº 25']){
  assert.equal(recipeStyle(style).canPlan,true,style);
  assert.ok(buildRecipeWeek(planner,recipes,fields,{style})[0].lunch,style);
 }
});
