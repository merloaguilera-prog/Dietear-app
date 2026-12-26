"use client";
import {useState} from 'react';
import {VEGETARIAN_MENU_DAYS,vegetarianMenuDay} from '../lib/vegetarian-menu.mjs';

export default function VegetarianMenuIdeas({recipes,restrictions,dislikes,onViewRecipe}){
 const [day,setDay]=useState(0);
 const meals=vegetarianMenuDay(recipes,day,{restrictions,dislikes});
 return <details className="dietGuide vegetarianMenuIdeas" aria-label="Ideas vegetarianas de 12 días">
  <summary>12 días de ideas vegetarianas</summary>
  <p>Explora cinco momentos de comida al día y 60 fichas diferentes. Son ideas culinarias, no un menú nutricional completo ni personalizado. Adapta tus elecciones, comprueba ingredientes, etiquetas y trazas y elige quesos con cuajo apto para vegetarianos.</p>
  <label>Día del menú <select aria-label="Día del menú vegetariano" value={day} onChange={event=>setDay(Number(event.target.value))}>
   {VEGETARIAN_MENU_DAYS.map((_,index)=><option key={index} value={index}>Día {index+1}</option>)}
  </select></label>
  <ul>{meals.map(({field,label,recipe})=><li key={field}>
   <strong>{label}: </strong>{recipe? <button type="button" className="secondaryBtn" onClick={()=>onViewRecipe(recipe)}>{recipe.name} — Ver ficha</button> : <span>No disponible con tus exclusiones. Consulta otra opción en el recetario.</span>}
  </li>)}</ul>
  <small>Algunas propuestas usan fichas ya existentes del catálogo compatible. No se modifica tu agenda ni se añaden comidas automáticamente.</small>
 </details>;
}
