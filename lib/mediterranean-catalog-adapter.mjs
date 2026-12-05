import {mediterraneanEditorialQueue,mediterraneanRecipeStatus} from './mediterranean-editorial-queue.mjs';

// Presentation boundary: drafts are available for internal review only.
// Public callers never receive unapproved recipe details or unverifiable claims.
export function mediterraneanPublicCatalog(){
 const queue=mediterraneanEditorialQueue();
 return Object.freeze({status:queue.pending?'not-published':'ready',total:queue.total,
  published:queue.ready,recipes:queue.pending?[]:queue.items.map(item=>mediterraneanRecipeStatus(item.id))});
}

export function mediterraneanInternalReviewCards(){
 const queue=mediterraneanEditorialQueue();
 return queue.items.map(item=>({id:item.id,name:item.name,slot:item.slot,servings:item.servings,
  minutes:item.minutes,ingredientCount:item.ingredientCount,ready:false,
  issues:[...item.issues],allergens:item.allergens,nutrition:item.nutrition,photo:item.photo}));
}
