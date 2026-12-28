"use client";
import {useState} from 'react';
import {generalMenuDay} from '../lib/general-menu-ideas.mjs';
import {restrictionList} from '../lib/recipe-selection.mjs';

export default function GeneralMenuIdeas({style,recipes,restrictions=[],dislikes=[],onViewRecipe}){
 const [day,setDay]=useState(0);
 const needsRestrictions=style==='Sin alimento X'&&!restrictionList(restrictions).length;
 const meals=generalMenuDay(recipes,style,day,{restrictions,dislikes});
 return <details className="dietGuide generalMenuIdeas" aria-label={'Ideas de 12 días: '+style}>
  <summary>12 días de ideas: {style}</summary>
  <p>Explora combinaciones de fichas existentes, con cinco momentos de comida y 24 almuerzos y cenas distintos antes de aplicar exclusiones. Son ideas culinarias, no un menú nutricional completo ni personalizado. Adapta tus elecciones y comprueba ingredientes, etiquetas y trazas.</p>
  {(style==='Sin gluten'||style==='Sin lactosa'||style==='Sin alimento X')&&<p><strong>Cribado orientativo, no certificación.</strong> Estas ideas no garantizan la ausencia de alérgenos, gluten, lactosa ni contaminación cruzada. Si necesitas una exclusión por motivos médicos, confirma la adecuación de los productos y de la elaboración con tu profesional sanitario.</p>}
  {needsRestrictions?<p role="status">Indica primero qué alimento deseas excluir en tu perfil. No se mostrarán propuestas sin esa información.</p>:<>
   <label>Día del menú <select aria-label="Día de las ideas" value={day} onChange={event=>setDay(Number(event.target.value))}>
    {Array.from({length:12},(_,index)=><option key={index} value={index}>Día {index+1}</option>)}
   </select></label>
   <ul>{meals.map(({field,label,recipe})=><li key={field}><strong>{label}: </strong>{recipe?<button type="button" className="secondaryBtn" onClick={()=>onViewRecipe(recipe)}>{recipe.name} — Ver ficha</button>:<span>No disponible con tus exclusiones. Consulta otra opción en el recetario.</span>}</li>)}</ul>
  </>}
  <small>Algunas propuestas usan fichas del catálogo general compartidas con otros estilos. No se modifica tu agenda ni se añaden comidas automáticamente.</small>
 </details>;
}
