import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recipeFitsStyle,recipeHasRestriction} from '../lib/recipe-selection.mjs';
import {GENERAL_MENU_STYLES,GENERAL_MENU_FIELDS,generalMenuStyle,generalMenuDay} from '../lib/general-menu-ideas.mjs';
const recipes=JSON.parse(readFileSync(new URL('../lib/recipes-expanded.json',import.meta.url),'utf8'));

for(const style of GENERAL_MENU_STYLES.filter(s=>s!=='Sin alimento X')){
 test(style+' offers twelve culinary days, five compatible slots per day, 24 distinct mains',()=>{
  const mains=[];
  const before=JSON.stringify(recipes);
  for(let day=0;day<12;day++){
   const meals=generalMenuDay(recipes,style,day);
   assert.deepEqual(meals.map(m=>m.field),GENERAL_MENU_FIELDS.map(([field])=>field));
   assert.equal(new Set(meals.map(m=>m.recipe?.id)).size,5);
   for(const {field,recipe} of meals){
    assert.ok(recipe,style+' day '+(day+1)+' '+field);
    assert.ok(recipe.mealTypes.includes(field));
    assert.ok(recipeFitsStyle(recipe,style));
    assert.ok(recipe.id.startsWith('receta-'));
    if(['lunch','dinner'].includes(field))mains.push(recipe.id);
   }
  }
  assert.equal(new Set(mains).size,24);
  assert.equal(JSON.stringify(recipes),before);
  for(const day of [-1,12,1.2,'2',NaN])assert.deepEqual(generalMenuDay(recipes,style,day),[]);
 });
}
test('all general rotations hide incompatible, excluded, disliked, and missing recipes without modifying data',()=>{
 const restrictions=['gluten, leche','huevo','pescado','soja','frutos secos'];
 const terms=['gluten','leche','huevo','pescado','soja','frutos secos'];
 const dislikes=['receta-21','receta-39'];
 for(const style of GENERAL_MENU_STYLES)for(let day=0;day<12;day++)for(const {recipe} of generalMenuDay(recipes,style,day,{restrictions,dislikes})){
  if(recipe){assert.ok(!recipeHasRestriction(recipe,terms));assert.ok(!dislikes.includes(recipe.id));}
 }
 assert.equal(generalMenuDay(recipes,'Equilibrada',0,{dislikes:['receta-39']})[2].recipe,null);
 assert.ok(generalMenuDay([],'Mediterránea',0).every(m=>m.recipe===null));
 const modified=recipes.map(r=>r.id==='receta-77'?{...r,ingredients:[['Trigo',100,'g']]}:r);
 assert.equal(generalMenuDay(modified,'Sin gluten',0)[0].recipe,null);
 const dairy=recipes.map(r=>r.id==='receta-5'?{...r,ingredients:[['Leche',100,'g']]}:r);
 assert.equal(generalMenuDay(dairy,'Sin lactosa',0)[0].recipe,null);
});
test('custom ideas require exclusions, clinical, unsupported and separate menus do not inherit generic rotations',()=>{
 assert.deepEqual(generalMenuDay(recipes,'Sin alimento X',0),[]);
 assert.deepEqual(generalMenuDay(recipes,'Sin alimento X',0,{restrictions:['  ']}),[]);
 const custom=generalMenuDay(recipes,'Sin alimento X',0,{restrictions:['leche']});
 assert.equal(custom.length,5);assert.equal(custom[0].recipe,null);
 for(const style of ['Diabética','Hiposódica','Hipocalórica','Hipercalórica','Musulmana / Halal','Baja en fibra','Baja en residuos','Rica en proteínas','Ganancia muscular','Dieta por puntos','Keto','Ayuno intermitente','Rica en fibra','Sin azúcar añadido','Vegana','Vegetariana','Desconocida']){
  assert.equal(generalMenuStyle(style),null,style);
  assert.deepEqual(generalMenuDay(recipes,style,0),[],style);
 }
 assert.equal(generalMenuStyle(' MEDITERRANEA '),'Mediterránea');
});
