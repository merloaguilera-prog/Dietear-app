import {recipeFitsStyle, recipeHasRestriction} from './recipe-selection.mjs';
import {VEGAN_MENU_FIELDS} from './vegan-menu.mjs';

// Rotación editorial de ideas culinarias, no pauta nutricional ni plan personalizado.
// Cada una de las veinte fichas propias aparece una vez, con cuarenta fichas
// del catálogo general ya existente. Los 60 identificadores son distintos.
export const VEGETARIAN_MENU_FIELDS = VEGAN_MENU_FIELDS;
export const VEGETARIAN_MENU_DAYS = Object.freeze([
  {"breakfast":"vegetariana-01","midmorning1":"vegetariana-05","lunch":"vegetariana-09","snack1":"vegetariana-07","dinner":"vegetariana-15"},
  {"breakfast":"vegetariana-02","midmorning1":"vegetariana-06","lunch":"vegetariana-10","snack1":"vegetariana-08","dinner":"vegetariana-16"},
  {"breakfast":"vegetariana-03","midmorning1":"receta-13","lunch":"vegetariana-11","snack1":"receta-5","dinner":"vegetariana-17"},
  {"breakfast":"vegetariana-04","midmorning1":"receta-14","lunch":"vegetariana-12","snack1":"receta-6","dinner":"vegetariana-18"},
  {"breakfast":"receta-7","midmorning1":"receta-15","lunch":"vegetariana-13","snack1":"receta-8","dinner":"vegetariana-19"},
  {"breakfast":"receta-9","midmorning1":"receta-17","lunch":"vegetariana-14","snack1":"receta-12","dinner":"vegetariana-20"},
  {"breakfast":"receta-10","midmorning1":"receta-18","lunch":"receta-25","snack1":"receta-58","dinner":"receta-20"},
  {"breakfast":"receta-64","midmorning1":"receta-19","lunch":"receta-26","snack1":"receta-59","dinner":"receta-36"},
  {"breakfast":"receta-77","midmorning1":"receta-62","lunch":"receta-28","snack1":"receta-60","dinner":"receta-48"},
  {"breakfast":"receta-78","midmorning1":"receta-11","lunch":"receta-29","snack1":"receta-63","dinner":"receta-49"},
  {"breakfast":"receta-79","midmorning1":"receta-61","lunch":"receta-31","snack1":"receta-65","dinner":"receta-72"},
  {"breakfast":"receta-80","midmorning1":"receta-68","lunch":"receta-34","snack1":"receta-66","dinner":"receta-74"}
].map(Object.freeze));

export function vegetarianMenuDay(recipes, day, {restrictions=[],dislikes=[]}={}) {
  if (!Number.isInteger(day) || day<0 || day>=VEGETARIAN_MENU_DAYS.length) return [];
  const byId = new Map(recipes.map(recipe=>[recipe.id,recipe]));
  return VEGETARIAN_MENU_FIELDS.map(([field,label])=>{
    const candidate=byId.get(VEGETARIAN_MENU_DAYS[day][field]);
    const recipe=candidate && candidate.mealTypes.includes(field) &&
      recipeFitsStyle(candidate,'Vegetariana') &&
      !recipeHasRestriction(candidate,restrictions) &&
      !dislikes.includes(candidate.id) ? candidate : null;
    return {field,label,recipe};
  });
}
