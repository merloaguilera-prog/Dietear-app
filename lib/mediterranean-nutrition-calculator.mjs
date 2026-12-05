// Nutrient calculations use edible ingredient weights and explicitly sourced rows.
// Missing data are never treated as zero. Values are estimates, not laboratory results.
export function calculateRecipeNutrition(ingredients, rows, {eggGrams=null}={}) {
 if(!Array.isArray(ingredients)||!rows||typeof rows!=='object'||Array.isArray(rows)) return {complete:false,missing:Array.isArray(ingredients)?ingredients:[],sources:[],nutrition:null};
 const totals={kcal:0,protein:0,carbohydrate:0,fat:0,fiber:0};
 let sodiumMg=0,sodiumComplete=true;
 const missing=[],sources=new Set();
 for(const ingredient of ingredients){
  const match=typeof ingredient==='string'&&ingredient.trim().match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s+(g|unidad(?:es)?)$/i);
  if(!match){missing.push(ingredient);continue;}
  const [,name,amount,rawUnit]=match;
  const unit=rawUnit.toLocaleLowerCase('es');
  const key=name.trim().toLocaleLowerCase('es');
  const row=Object.hasOwn(rows,key)?rows[key]:null;
  const grams=Number(amount.replace(',','.'))*(unit==='g'?1:/^huevos?$/.test(key)&&Number.isFinite(eggGrams)&&eggGrams>0?eggGrams:NaN);
  if(!row||!Number.isFinite(grams)||grams<=0||typeof row.source!=='string'||!row.source.trim()||Object.keys(totals).some(k=>!Number.isFinite(row[k])||row[k]<0)){missing.push(ingredient);continue;}
  for(const k of Object.keys(totals))totals[k]+=row[k]*grams/100;
  if(Number.isFinite(row.sodiumMg)&&row.sodiumMg>=0)sodiumMg+=row.sodiumMg*grams/100;
  else sodiumComplete=false;
  sources.add(row.source);
 }
 return {complete:ingredients.length>0&&missing.length===0,missing,sources:[...sources],nutrition:ingredients.length>0&&missing.length===0?{...Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,Math.round(v*10)/10])),sodiumMg:sodiumComplete?Math.round(sodiumMg*10)/10:null}:null};
}
