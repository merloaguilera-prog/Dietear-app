import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url),'utf8'));
const files=['mediterranea-invierno-recetas-principales.json','mediterranea-invierno-recetas-desayunos-snacks.json'];
const recipes=files.flatMap(f=>read(f).recipes);

// Readiness is evaluated for each recipe; null never means zero or safe for allergies.
export function mediterraneanRecipeStatus(id){
 const r=recipes.find(x=>x.id===id);
 if(!r)throw new RangeError('Receta desconocida');
 const issues=[];
 if(!r.ingredients?.length||!r.preparation?.trim()||!Number.isFinite(r.minutes))issues.push('missing-recipe-details');
 if(!Array.isArray(r.allergens)||r.allergenStatus!=='reviewed')issues.push('allergens-not-reviewed');
 if(!r.nutrition||!r.nutrition.source||r.nutrition.reviewStatus!=='reviewed')issues.push('nutrition-not-verified');
 if(!r.photo||!r.photo.url||!r.photo.license||!(r.photo.attribution||r.photo.credit))issues.push('photo-rights-not-verified');
 if(r.reviewStatus!=='approved')issues.push('editorial-review-pending');
 return {id:r.id,name:r.name,slot:r.slot,servings:r.servings,minutes:r.minutes,
  ingredientCount:Array.isArray(r.ingredients)?r.ingredients.length:0,allergens:issues.includes('allergens-not-reviewed')?null:r.allergens,
  nutrition:issues.includes('nutrition-not-verified')?null:r.nutrition,
  photo:issues.includes('photo-rights-not-verified')?null:r.photo,
  ready:issues.length===0,issues};
}
export function mediterraneanEditorialQueue(){
 const entries=recipes.map(r=>mediterraneanRecipeStatus(r.id));
 return {total:entries.length,ready:entries.filter(e=>e.ready).length,pending:entries.filter(e=>!e.ready).length,
  items:entries.filter(e=>!e.ready)};
}
