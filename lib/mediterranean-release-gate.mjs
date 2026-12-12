import {auditMediterraneanRecipes} from './mediterranean-recipe-audit.mjs';

// Machine-readable release gate. Incomplete draft content must not enter production.
export function mediterraneanReleaseGate(){
 const audit=auditMediterraneanRecipes();
 const blockers=[...audit.errors,...audit.warnings];
 if(audit.recipeCount!==60)blockers.push({problem:'unexpected-recipe-count',value:audit.recipeCount});
 if(!audit.ready)blockers.push({problem:'editorial-and-source-approval-pending'});
 return Object.freeze({feature:'mediterranea-invierno',expectedRecipes:60,actualRecipes:audit.recipeCount,
  status:blockers.length?'blocked':'ready',publishable:blockers.length===0,
  blockers,checkedFields:['ingredient-allergens','nutrition-source','photo-license-credit-source','editorial-approval']});
}
