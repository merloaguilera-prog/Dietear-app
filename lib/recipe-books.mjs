import {recipeFitsStyle, recipeHasRestriction} from './recipe-selection.mjs';

// Editorial selections from the existing catalogue. Ingredient screening still
// applies after selection; IDs and limits are checked against the real recipes.
export const MAX_SHARED_RECIPES = 5;
export const RECIPE_BOOK_TARGET = Object.freeze({breakfast:4,midmorning:2,lunch:6,snack:2,dinner:6,total:20});
export function recipeBookAudit(book,recipes){const ids=book?.recipeIds||[];const byId=new Map(recipes.map(r=>[r.id,r]));const duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);const missing=ids.filter(id=>!byId.has(id));const counts={};for(const [group,types] of Object.entries({breakfast:['breakfast'],midmorning:['midmorning1'],lunch:['lunch'],snack:['snack1','snack2'],dinner:['dinner']}))counts[group]=ids.filter(id=>byId.get(id)?.mealTypes.some(t=>types.includes(t))).length;return {total:ids.length,duplicates,missing,counts,meetsMinimum:ids.length>=20&&!duplicates.length&&!missing.length&&Object.entries(counts).every(([key,count])=>count>=RECIPE_BOOK_TARGET[key])};}

export const RECIPE_BOOKS = {
  "balanced": {
    "name": "Equilibrada",
    "recipeIds": [
      "pollo",
      "arroz",
      "receta-43",
      "legumbre",
      "pescado",
      "receta-7",
      "receta-9",
      "receta-14",
      "receta-20",
      "receta-25",
      "receta-32",
      "receta-37",
      "receta-49",
      "receta-58",
      "receta-60",
      "receta-64"
    ]
  },
  "mediterranean": {
    "name": "Mediterránea",
    "recipeIds": [
      "receta-45",
      "receta-44",
      "receta-47",
      "pescado",
      "receta-5",
      "receta-6",
      "receta-9",
      "receta-16",
      "receta-21",
      "receta-27",
      "receta-32",
      "receta-36",
      "receta-39",
      "receta-46",
      "receta-50",
      "receta-55"
    ]
  },
  "vegan": {
    "name": "Vegana",
    "recipeIds": ["vegana-01", "vegana-02", "vegana-03", "vegana-04", "vegana-05", "vegana-06", "vegana-07", "vegana-08", "vegana-09", "vegana-10", "vegana-11", "vegana-12", "vegana-13", "vegana-14", "vegana-15", "vegana-16", "vegana-17", "vegana-18", "vegana-19", "vegana-20"]
  },
  "vegetarian": {
    "name": "Vegetariana",
    "recipeIds": ["vegetariana-01", "vegetariana-02", "vegetariana-03", "vegetariana-04", "vegetariana-05", "vegetariana-06", "vegetariana-07", "vegetariana-08", "vegetariana-09", "vegetariana-10", "vegetariana-11", "vegetariana-12", "vegetariana-13", "vegetariana-14", "vegetariana-15", "vegetariana-16", "vegetariana-17", "vegetariana-18", "vegetariana-19", "vegetariana-20"]
  },
  "lactose": {
    "name": "Sin lactosa",
    "recipeIds": [
      "lactosa-01",
      "lactosa-02",
      "lactosa-03",
      "lactosa-04",
      "lactosa-05",
      "lactosa-06",
      "lactosa-07",
      "lactosa-08",
      "receta-38",
      "receta-40",
      "receta-54",
      "receta-6",
      "receta-12",
      "receta-13",
      "receta-17",
      "receta-22",
      "receta-29",
      "receta-30",
      "receta-33",
      "receta-34",
      "receta-37",
      "receta-41",
      "receta-42",
      "receta-47"
    ]
  },
  "gluten": {
    "name": "Sin gluten",
    "recipeIds": [
      "receta-46",
      "receta-21",
      "receta-24",
      "receta-15",
      "receta-17",
      "receta-18",
      "receta-26",
      "receta-28",
      "receta-31",
      "receta-38",
      "receta-44",
      "receta-51",
      "receta-52",
      "receta-54",
      "receta-57",
      "receta-62"
    ]
  },
  "maintenance": {
    "name": "Mantenimiento",
    "recipeIds": [
      "receta-23",
      "receta-34",
      "receta-27",
      "receta-73",
      "receta-7",
      "receta-8",
      "receta-14",
      "receta-19",
      "receta-28",
      "receta-39",
      "receta-43",
      "receta-48",
      "receta-53",
      "receta-55",
      "receta-58",
      "receta-63",
      "receta-65",
      "receta-66",
      "receta-67",
      "receta-69"
    ]
  },
  "custom": {
    "name": "Sin alimento X",
    "recipeIds": [
      "receta-41",
      "receta-29",
      "receta-56",
      "receta-5",
      "receta-10",
      "receta-11",
      "receta-13",
      "receta-16",
      "receta-23",
      "receta-24",
      "receta-35",
      "receta-40",
      "receta-45",
      "receta-59",
      "receta-61",
      "receta-64"
    ]
  }
};
// Additional culinary collections. These are ingredient-based suggestions, not clinical prescriptions.
export const ADDITIONAL_RECIPE_BOOKS={
 fiber:{name:'Rica en fibra',recipeIds:['fibra-01','fibra-02','fibra-03','fibra-04','fibra-05','fibra-06','fibra-07','fibra-08','receta-21','receta-26','receta-27','receta-28','receta-29','receta-35','receta-17','receta-24','receta-33','receta-53','receta-54','receta-61']},
 noAddedSugar:{name:'Sin azúcar añadido',recipeIds:['receta-13','receta-15','receta-17','receta-20','receta-21','receta-23','receta-26','receta-27','receta-28','receta-31','receta-34','receta-39']},
 proteinIdeas:{name:'Rica en proteínas',recipeIds:['proteina-01','proteina-02','proteina-03','proteina-04','proteina-05','proteina-06','proteina-07','proteina-08','pollo','pescado','receta-20','receta-25','receta-31','receta-38','receta-39','receta-43','receta-44','receta-48','receta-49','receta-51']},
 muscleIdeas:{name:'Ganancia muscular',recipeIds:['musculo-01','musculo-02','musculo-03','musculo-04','musculo-05','musculo-06','musculo-07','musculo-08','pollo','arroz','receta-21','receta-25','receta-31','receta-32','receta-35','receta-36','receta-38','receta-43','receta-51','receta-63']},
 lowSodiumIdeas:{name:'Hiposódica',recipeIds:['receta-13','receta-20','receta-23','receta-26','receta-28','receta-31','receta-34','receta-36','receta-39','receta-40','receta-48','receta-53']},
 halalIdeas:{name:'Musulmana / Halal',recipeIds:['receta-13','receta-15','receta-17','receta-21','receta-23','receta-26','receta-27','receta-28','receta-29','receta-34','receta-35','receta-54']},
 diabetesIdeas:{name:'Diabética',recipeIds:['receta-20','receta-21','receta-23','receta-26','receta-27','receta-28','receta-31','receta-39','receta-43','receta-44','receta-48','receta-51']},
 lowEnergyIdeas:{name:'Hipocalórica',recipeIds:['receta-13','receta-17','receta-20','receta-23','receta-26','receta-28','receta-39','receta-40','receta-44','receta-48','receta-50','receta-54']},
 highEnergyIdeas:{name:'Hipercalórica',recipeIds:['receta-8','receta-12','receta-15','receta-19','receta-24','receta-25','receta-31','receta-32','receta-35','receta-43','receta-57','receta-63']},
 lowFiberIdeas:{name:'Baja en fibra',recipeIds:['receta-13','receta-14','receta-18','receta-20','receta-23','receta-36','receta-38','receta-39','receta-40','receta-44','receta-48','receta-50']},
 lowResidueIdeas:{name:'Baja en residuos',recipeIds:['receta-13','receta-14','receta-18','receta-20','receta-23','receta-36','receta-38','receta-39','receta-40','receta-44','receta-48','receta-50']},
 pointsIdeas:{name:'Dieta por puntos',recipeIds:['receta-5','receta-7','receta-13','receta-17','receta-20','receta-21','receta-23','receta-26','receta-28','receta-31','receta-39','receta-44']}
};

// Catalogue expansion is deterministic and does not fabricate recipe records.
// Clinical collections remain suggestions only; ingredient screening is not certification.
const MEAL_GROUPS={breakfast:['breakfast'],midmorning:['midmorning1'],lunch:['lunch'],snack:['snack1','snack2'],dinner:['dinner']};
export function expandRecipeBook(book,recipes,{minimum=20}={}){
 if(!book)return null;
 const byId=new Map(recipes.map(r=>[r.id,r]));
 const ids=[...new Set(book.recipeIds)].filter(id=>byId.has(id));
 const pool=recipes.filter(r=>!ids.includes(r.id)&&!Number.isInteger(r.veganPhoto)&&!Number.isInteger(r.vegetarianPhoto)&&(!r.editorialCollection||(r.editorialCollection==='fiber'&&book.name==='Rica en fibra'||r.editorialCollection==='protein'&&book.name==='Rica en proteínas'||r.editorialCollection==='muscle'&&book.name==='Ganancia muscular'||r.editorialCollection==='lactose'&&book.name==='Sin lactosa'))&&recipeFitsStyle(r,book.name));
 const count=group=>ids.filter(id=>byId.get(id).mealTypes.some(t=>MEAL_GROUPS[group].includes(t))).length;
 for(const [group,target] of Object.entries(RECIPE_BOOK_TARGET)){
  if(group==='total')continue;
  while(count(group)<target){
   const index=pool.findIndex(r=>r.mealTypes.some(t=>MEAL_GROUPS[group].includes(t)));
   if(index<0)break;
   ids.push(pool.splice(index,1)[0].id);
  }
 }
 while(ids.length<minimum&&pool.length)ids.push(pool.shift().id);
 return {...book,recipeIds:ids};
}

const normalize=value=>String(value||'').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const aliases={
 '':'balanced','equilibrada':'balanced','mediterranea':'mediterranean',
 'vegana':'vegan','vegetariana':'vegetarian','sin lactosa':'lactose',
 'sin gluten':'gluten','rica en fibra':'fiber','rica en proteinas':'proteinIdeas','rica en proteina':'proteinIdeas','alta en proteina':'proteinIdeas','ganancia muscular':'muscleIdeas','ganar musculo':'muscleIdeas','hiposodica':'lowSodiumIdeas','musulmana / halal':'halalIdeas','diabetica':'diabetesIdeas','hipocalorica':'lowEnergyIdeas','hipercalorica':'highEnergyIdeas','baja en fibra':'lowFiberIdeas','baja en residuos':'lowResidueIdeas','dieta por puntos':'pointsIdeas','por puntos (equilibrada)':'pointsIdeas','sin azucar anadido':'noAddedSugar','mantenimiento':'maintenance','sin alimento x':'custom'
};
export function recipeBookForStyle(style='Equilibrada'){
 const key=aliases[normalize(style)];return RECIPE_BOOKS[key]||ADDITIONAL_RECIPE_BOOKS[key]||null;
}
export function selectRecipeBook(recipes,style,{restrictions=[],expanded=false}={}){
 const book=recipeBookForStyle(style);
 const byId=new Map(recipes.map(recipe=>[recipe.id,recipe]));
 const candidates=expanded?recipes:(expandRecipeBook(book,recipes)?.recipeIds||[]).map(id=>byId.get(id)).filter(Boolean);
 // Specialized styles without a reviewed book never inherit the generic book.
 // The full catalogue remains available as an explicit, separate choice.
 return candidates.filter(recipe=>recipeFitsStyle(recipe,style)&&!recipeHasRestriction(recipe,restrictions));
}
