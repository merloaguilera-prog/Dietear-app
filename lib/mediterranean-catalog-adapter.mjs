import {readFileSync} from 'node:fs';
import {mediterraneanEditorialQueue,mediterraneanRecipeStatus} from './mediterranean-editorial-queue.mjs';

const recipeFiles=['mediterranea-invierno-recetas-principales.json','mediterranea-invierno-recetas-desayunos-snacks.json'];
const allRecipeIds=()=>recipeFiles.flatMap(name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url),'utf8')).recipes.map(recipe=>recipe.id));

// Presentation boundary: drafts are available for internal review only.
// Public callers never receive unapproved recipe details or unverifiable claims.
export function mediterraneanPublicCatalog(){
 const queue=mediterraneanEditorialQueue();
 return Object.freeze({status:queue.pending?'not-published':'ready',total:queue.total,
  published:queue.pending?0:queue.ready,
  recipes:queue.pending?[]:allRecipeIds().map(id=>mediterraneanRecipeStatus(id))});
}

export function mediterraneanInternalReviewCards(){
 const queue=mediterraneanEditorialQueue();
 return queue.items.map(item=>({id:item.id,name:item.name,slot:item.slot,servings:item.servings,
  minutes:item.minutes,ingredientCount:item.ingredientCount,ready:false,
  issues:[...item.issues],allergens:item.allergens,nutrition:item.nutrition,photo:item.photo}));
}
