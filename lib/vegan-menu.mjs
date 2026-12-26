import {recipeFitsStyle, recipeHasRestriction} from './recipe-selection.mjs';

// Una rotación de ideas culinarias, no una pauta nutricional ni una dieta
// personalizada. Los días 7–12 reutilizan platos del catálogo general para
// evitar duplicar fichas o modificar las veinte recetas propias.
export const VEGAN_MENU_FIELDS = Object.freeze([
  ['breakfast','Desayuno'], ['midmorning1','Media mañana'],
  ['lunch','Almuerzo'], ['snack1','Merienda'], ['dinner','Cena']
].map(Object.freeze));

const id = n => 'vegana-' + String(n).padStart(2,'0');
const lunches = [9,10,11,12,13,14].map(id).concat(['receta-69','receta-71','receta-75','receta-30','receta-35','receta-21']);
const dinners = [15,16,17,18,19,20].map(id).concat(['receta-76','receta-42','receta-24','receta-27','receta-54','receta-52']);

export const VEGAN_MENU_DAYS = Object.freeze(lunches.map((lunch,i)=>Object.freeze({
  breakfast:id(1+i%4), midmorning1:id(5+i%2), lunch,
  snack1:id(7+(Math.floor(i/2)%2)), dinner:dinners[i]
})));

export function veganMenuDay(recipes, day, {restrictions=[],dislikes=[]}={}) {
  if (!Number.isInteger(day) || day<0 || day>=VEGAN_MENU_DAYS.length) return [];
  const byId = new Map(recipes.map(recipe=>[recipe.id,recipe]));
  return VEGAN_MENU_FIELDS.map(([field,label])=>{
    const candidate=byId.get(VEGAN_MENU_DAYS[day][field]);
    const recipe=candidate && candidate.mealTypes.includes(field) &&
      recipeFitsStyle(candidate,'Vegana') &&
      !recipeHasRestriction(candidate,restrictions) &&
      !dislikes.includes(candidate.id) ? candidate : null;
    return {field,label,recipe};
  });
}
