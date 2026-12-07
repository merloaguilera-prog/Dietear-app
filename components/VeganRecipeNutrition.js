const number = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 1});
const primary = [['kcal','Energía','kcal'],['protein','Proteínas','g'],['carbs','Hidratos totales (incluyen fibra)','g'],['fat','Grasas','g']];
const secondary = [['fiber','Fibra','g'],['sugars','Azúcares totales','g'],['saturated','Grasas saturadas','g'],['sodium','Sodio','mg'],['calcium','Calcio','mg'],['iron','Hierro','mg']];

export default function VeganRecipeNutrition({recipe}) {
 const format = (key, unit) => Number.isFinite(recipe.nutrition[key]) ? number.format(recipe.nutrition[key]) + ' ' + unit : 'Dato no disponible';
 return <div className="recipeNutrition">
  <p><strong>Aporte estimado por ración:</strong> {primary.map(([key,label,unit])=>label+': '+format(key,unit)).join(' · ')}</p>
  <p><strong>Alérgenos declarados:</strong> {recipe.allergens.join(', ') || 'No identificados en los ingredientes de referencia'}. Revisa etiquetas y posibles trazas.</p>
  <details><summary>Más datos nutricionales</summary>
   <ul>{secondary.map(([key,label,unit])=><li key={key}>{label}: {format(key,unit)}</li>)}</ul>
   <small>Estimación según ingredientes y cantidades de referencia, sin añadidos. Los valores varían según la marca y la preparación. <a href="https://fdc.nal.usda.gov/download-datasets/" target="_blank" rel="noreferrer">Fuente: USDA SR Legacy</a>.</small>
  </details>
 </div>;
}
