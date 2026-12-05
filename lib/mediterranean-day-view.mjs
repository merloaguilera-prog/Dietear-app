import {readFileSync} from 'node:fs';
import {mediterraneanRecipeStatus} from './mediterranean-editorial-queue.mjs';
import {mediterraneanReleaseGate} from './mediterranean-release-gate.mjs';

const menu=JSON.parse(readFileSync(new URL('../docs/mediterranea-invierno-menu.json',import.meta.url),'utf8'));
const SLOTS=['desayuno','mediaManana','almuerzo','merienda','cena'];

// Only for internal editorial preview. This function deliberately does not expose
// ingredients or unreviewed nutrition/allergen/photo claims.
export function mediterraneanDayPreview(day){
 if(!Number.isInteger(day)||day<1||day>12)throw new RangeError('Día fuera del piloto mediterráneo');
 const entry=menu.days.find(item=>item.day===day);
 if(!entry||entry.meals.length!==5||entry.meals.some((meal,index)=>meal.slot!==SLOTS[index]))
  throw new Error('Menú mediterráneo incompleto');
 return {day,season:menu.season,diet:menu.diet,editorialOnly:true,
  meals:entry.meals.map(meal=>{
   const status=mediterraneanRecipeStatus(meal.id);
   if(status.name!==meal.name||status.slot!==meal.slot)throw new Error('Receta y menú no coinciden');
   return {id:meal.id,slot:meal.slot,name:meal.name,minutes:status.minutes,
    ready:status.ready,issues:[...status.issues],nutrition:status.nutrition,
    allergens:status.allergens,photo:status.photo};
  })};
}

// Publication is all-or-nothing: no partial day can escape the release gate.
export function mediterraneanPublishedDay(day){
 const gate=mediterraneanReleaseGate();
 if(!gate.publishable)return null;
 return mediterraneanDayPreview(day);
}
