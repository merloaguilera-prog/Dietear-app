import {recipeBookForStyle} from './recipe-books.mjs';
import {recipeFitsStyle,recipeHasRestriction,recipeStyle,restrictionList} from './recipe-selection.mjs';
import {VEGAN_MENU_FIELDS} from './vegan-menu.mjs';

// Ideas culinarias sobre fichas ya existentes; nunca prescriben un plan,
// metas energéticas o porciones. No habilitar colecciones clínicas en revisión.
const ROTATIONS=Object.freeze({
  "Equilibrada": Object.freeze([
    {"breakfast":"receta-7","midmorning1":"receta-13","lunch":"receta-39","snack1":"receta-19","dinner":"receta-23"},
    {"breakfast":"receta-9","midmorning1":"receta-14","lunch":"receta-21","snack1":"receta-12","dinner":"receta-44"},
    {"breakfast":"receta-10","midmorning1":"receta-15","lunch":"receta-32","snack1":"receta-60","dinner":"receta-48"},
    {"breakfast":"receta-8","midmorning1":"receta-17","lunch":"receta-31","snack1":"receta-13","dinner":"receta-54"},
    {"breakfast":"receta-58","midmorning1":"receta-18","lunch":"receta-43","snack1":"receta-15","dinner":"receta-46"},
    {"breakfast":"receta-60","midmorning1":"receta-19","lunch":"receta-35","snack1":"receta-17","dinner":"receta-26"},
    {"breakfast":"receta-64","midmorning1":"receta-62","lunch":"receta-73","snack1":"receta-14","dinner":"receta-50"},
    {"breakfast":"receta-65","midmorning1":"receta-11","lunch":"receta-22","snack1":"receta-18","dinner":"receta-37"},
    {"breakfast":"receta-66","midmorning1":"receta-16","lunch":"receta-25","snack1":"receta-62","dinner":"receta-51"},
    {"breakfast":"receta-68","midmorning1":"receta-61","lunch":"receta-71","snack1":"receta-59","dinner":"receta-70"},
    {"breakfast":"receta-77","midmorning1":"receta-5","lunch":"receta-45","snack1":"receta-63","dinner":"receta-72"},
    {"breakfast":"receta-78","midmorning1":"receta-6","lunch":"receta-29","snack1":"receta-67","dinner":"receta-74"}
  ].map(Object.freeze)),
  "Mediterránea": Object.freeze([
    {"breakfast":"receta-5","midmorning1":"receta-13","lunch":"receta-21","snack1":"receta-19","dinner":"receta-20"},
    {"breakfast":"receta-6","midmorning1":"receta-15","lunch":"receta-44","snack1":"receta-58","dinner":"receta-55"},
    {"breakfast":"receta-9","midmorning1":"receta-17","lunch":"receta-32","snack1":"receta-14","dinner":"receta-46"},
    {"breakfast":"receta-10","midmorning1":"receta-18","lunch":"receta-45","snack1":"receta-62","dinner":"receta-50"},
    {"breakfast":"receta-7","midmorning1":"receta-19","lunch":"receta-69","snack1":"receta-13","dinner":"receta-33"},
    {"breakfast":"receta-58","midmorning1":"receta-62","lunch":"receta-27","snack1":"receta-59","dinner":"receta-23"},
    {"breakfast":"receta-61","midmorning1":"receta-14","lunch":"receta-43","snack1":"receta-15","dinner":"receta-29"},
    {"breakfast":"receta-64","midmorning1":"receta-11","lunch":"receta-71","snack1":"receta-17","dinner":"receta-70"},
    {"breakfast":"receta-65","midmorning1":"receta-13","lunch":"receta-25","snack1":"receta-18","dinner":"receta-53"},
    {"breakfast":"receta-66","midmorning1":"receta-15","lunch":"receta-26","snack1":"receta-13","dinner":"receta-36"},
    {"breakfast":"receta-67","midmorning1":"receta-17","lunch":"receta-39","snack1":"receta-62","dinner":"receta-49"},
    {"breakfast":"receta-68","midmorning1":"receta-62","lunch":"receta-35","snack1":"receta-14","dinner":"receta-54"}
  ].map(Object.freeze)),
  "Mantenimiento": Object.freeze([
    {"breakfast":"receta-8","midmorning1":"receta-13","lunch":"receta-73","snack1":"receta-15","dinner":"receta-23"},
    {"breakfast":"receta-10","midmorning1":"receta-14","lunch":"receta-39","snack1":"receta-19","dinner":"receta-48"},
    {"breakfast":"receta-9","midmorning1":"receta-15","lunch":"receta-34","snack1":"receta-60","dinner":"receta-53"},
    {"breakfast":"receta-7","midmorning1":"receta-17","lunch":"receta-21","snack1":"receta-13","dinner":"receta-55"},
    {"breakfast":"receta-58","midmorning1":"receta-18","lunch":"receta-43","snack1":"receta-14","dinner":"receta-27"},
    {"breakfast":"receta-60","midmorning1":"receta-19","lunch":"receta-32","snack1":"receta-17","dinner":"receta-44"},
    {"breakfast":"receta-64","midmorning1":"receta-62","lunch":"receta-69","snack1":"receta-18","dinner":"receta-49"},
    {"breakfast":"receta-65","midmorning1":"receta-11","lunch":"receta-25","snack1":"receta-62","dinner":"receta-46"},
    {"breakfast":"receta-66","midmorning1":"receta-16","lunch":"receta-38","snack1":"receta-59","dinner":"receta-28"},
    {"breakfast":"receta-68","midmorning1":"receta-61","lunch":"receta-45","snack1":"receta-12","dinner":"receta-72"},
    {"breakfast":"receta-77","midmorning1":"receta-5","lunch":"receta-35","snack1":"receta-63","dinner":"receta-70"},
    {"breakfast":"receta-80","midmorning1":"receta-6","lunch":"receta-56","snack1":"receta-67","dinner":"receta-74"}
  ].map(Object.freeze)),
  "Sin lactosa": Object.freeze([
    {"breakfast":"receta-5","midmorning1":"receta-13","lunch":"receta-38","snack1":"receta-15","dinner":"receta-54"},
    {"breakfast":"receta-6","midmorning1":"receta-15","lunch":"receta-40","snack1":"receta-17","dinner":"receta-47"},
    {"breakfast":"receta-9","midmorning1":"receta-17","lunch":"receta-22","snack1":"receta-62","dinner":"receta-20"},
    {"breakfast":"receta-10","midmorning1":"receta-62","lunch":"receta-29","snack1":"receta-13","dinner":"receta-21"},
    {"breakfast":"receta-12","midmorning1":"receta-16","lunch":"receta-30","snack1":"receta-13","dinner":"receta-25"},
    {"breakfast":"receta-61","midmorning1":"receta-13","lunch":"receta-33","snack1":"receta-15","dinner":"receta-26"},
    {"breakfast":"receta-64","midmorning1":"receta-15","lunch":"receta-34","snack1":"receta-17","dinner":"receta-28"},
    {"breakfast":"receta-67","midmorning1":"receta-17","lunch":"receta-37","snack1":"receta-62","dinner":"receta-36"},
    {"breakfast":"receta-77","midmorning1":"receta-62","lunch":"receta-41","snack1":"receta-15","dinner":"receta-43"},
    {"breakfast":"receta-78","midmorning1":"receta-13","lunch":"receta-42","snack1":"receta-17","dinner":"receta-44"},
    {"breakfast":"receta-79","midmorning1":"receta-15","lunch":"receta-45","snack1":"receta-62","dinner":"receta-48"},
    {"breakfast":"receta-80","midmorning1":"receta-17","lunch":"receta-71","snack1":"receta-13","dinner":"receta-53"}
  ].map(Object.freeze)),
  "Sin gluten": Object.freeze([
    {"breakfast":"receta-77","midmorning1":"receta-13","lunch":"receta-46","snack1":"receta-15","dinner":"receta-52"},
    {"breakfast":"receta-78","midmorning1":"receta-14","lunch":"receta-21","snack1":"receta-17","dinner":"receta-54"},
    {"breakfast":"receta-79","midmorning1":"receta-15","lunch":"receta-24","snack1":"receta-62","dinner":"receta-57"},
    {"breakfast":"receta-80","midmorning1":"receta-17","lunch":"receta-26","snack1":"receta-13","dinner":"receta-20"},
    {"breakfast":"receta-78","midmorning1":"receta-18","lunch":"receta-28","snack1":"receta-14","dinner":"receta-25"},
    {"breakfast":"receta-79","midmorning1":"receta-19","lunch":"receta-31","snack1":"receta-18","dinner":"receta-27"},
    {"breakfast":"receta-80","midmorning1":"receta-62","lunch":"receta-38","snack1":"receta-19","dinner":"receta-29"},
    {"breakfast":"receta-77","midmorning1":"receta-13","lunch":"receta-44","snack1":"receta-62","dinner":"receta-36"},
    {"breakfast":"receta-79","midmorning1":"receta-14","lunch":"receta-51","snack1":"receta-13","dinner":"receta-43"},
    {"breakfast":"receta-80","midmorning1":"receta-15","lunch":"receta-35","snack1":"receta-14","dinner":"receta-45"},
    {"breakfast":"receta-77","midmorning1":"receta-17","lunch":"receta-69","snack1":"receta-15","dinner":"receta-48"},
    {"breakfast":"receta-78","midmorning1":"receta-18","lunch":"receta-71","snack1":"receta-17","dinner":"receta-70"}
  ].map(Object.freeze))
});
export const GENERAL_MENU_STYLES=Object.freeze([...Object.keys(ROTATIONS),'Sin alimento X']);
export const GENERAL_MENU_FIELDS=VEGAN_MENU_FIELDS;
export function generalMenuStyle(style){
 const name=recipeBookForStyle(style)?.name;
 return recipeStyle(style).canPlan && GENERAL_MENU_STYLES.includes(name) ? name : null;
}
export function generalMenuDay(recipes,style,day,{restrictions=[],dislikes=[]}={}){
 const name=generalMenuStyle(style);
 if(!name||!Number.isInteger(day)||day<0||day>=12)return [];
 const excluded=restrictionList(restrictions);
 if(name==='Sin alimento X'&&!excluded.length)return [];
 const rotation=ROTATIONS[name==='Sin alimento X'?'Equilibrada':name];
 const byId=new Map(recipes.map(r=>[r.id,r]));
 return GENERAL_MENU_FIELDS.map(([field,label])=>{
  const candidate=byId.get(rotation[day][field]);
  const recipe=candidate&&candidate.mealTypes.includes(field)&&
   recipeFitsStyle(candidate,name)&&!recipeHasRestriction(candidate,excluded)&&
   !dislikes.includes(candidate.id)?candidate:null;
  return {field,label,recipe};
 });
}
