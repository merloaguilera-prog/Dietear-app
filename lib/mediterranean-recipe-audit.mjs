import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/'+name,import.meta.url),'utf8'));
const files=['mediterranea-invierno-recetas-principales.json','mediterranea-invierno-recetas-desayunos-snacks.json'];
const ALLERGENS=new Set(['gluten','crustáceos','huevos','pescado','cacahuetes','soja','leche','frutos de cáscara','apio','mostaza','sésamo','dióxido de azufre y sulfitos','altramuces','moluscos']);
const patterns=[['gluten',/\b(pan|trigo|pasta|cuscús|avena|cebada|centeno|harina)\b/i],['huevos',/\b(huevo|huevos|tortilla)\b/i],['pescado',/\b(merluza|salmón|sardina|atún|bacalao|caballa|boquerón|pescado)\b/i],['leche',/\b(leche|yogur|queso|requesón|kéfir)\b/i],['frutos de cáscara',/\b(nueces|almendras|avellanas|pistachos|anacardos)\b/i],['crustáceos',/\b(gambas|langostinos|camarones)\b/i],['moluscos',/\b(mejillones|almejas|calamares|pulpo)\b/i],['sésamo',/\b(sésamo|tahini)\b/i],['soja',/\b(soja|tofu)\b/i],['apio',/\b(apio)\b/i],['mostaza',/\b(mostaza)\b/i],['cacahuetes',/\b(cacahuetes)\b/i]];
export function auditMediterraneanRecipes(){
 const recipes=files.flatMap(f=>read(f).recipes);const errors=[],warnings=[];
 for(const r of recipes){
  const ingredientText=r.ingredients.join(' ');const declared=new Set(r.allergens??[]);
  for(const a of declared)if(!ALLERGENS.has(a))errors.push({id:r.id,problem:'allergen-label-not-standard',value:a});
  for(const [a,pattern] of patterns)if(pattern.test(ingredientText)&&!declared.has(a))warnings.push({id:r.id,problem:'possible-undeclared-allergen',value:a});
  if(r.nutrition&&!r.nutrition.source)errors.push({id:r.id,problem:'nutrition-without-source'});
  if(r.photo&&(!r.photo.license||!r.photo.credit||!r.photo.sourceUrl))errors.push({id:r.id,problem:'photo-without-license-evidence'});
  if(!r.ingredients?.length||!r.preparation||!(r.minutes>0))errors.push({id:r.id,problem:'incomplete-recipe'});
  if(r.reviewStatus==='approved'&&(!r.nutrition||!r.photo||r.allergenStatus!=='reviewed'))errors.push({id:r.id,problem:'premature-approval'});
 }
 return {recipeCount:recipes.length,errors,warnings,ready:recipes.length===60&&errors.length===0&&warnings.length===0&&recipes.every(r=>r.reviewStatus==='approved')};
}
