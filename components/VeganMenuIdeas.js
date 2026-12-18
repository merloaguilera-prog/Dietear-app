"use client";
import {useState} from 'react';
import {VEGAN_MENU_DAYS,veganMenuDay} from '../lib/vegan-menu.mjs';

export default function VeganMenuIdeas({recipes,restrictions,dislikes,onViewRecipe}){
 const [day,setDay]=useState(0);
 const meals=veganMenuDay(recipes,day,{restrictions,dislikes});
 return <details className="dietGuide veganMenuIdeas" aria-label="Ideas veganas de 12 días">
  <summary>12 días de ideas veganas</summary>
  <p>Combina cinco momentos de comida y 24 almuerzos y cenas diferentes. Son ideas culinarias, no un menú nutricional completo ni personalizado. Adapta tus elecciones y comprueba ingredientes, etiquetas y trazas.</p>
  <label>Día del menú <select aria-label="Día del menú vegano" value={day} onChange={event=>setDay(Number(event.target.value))}>
   {VEGAN_MENU_DAYS.map((_,index)=><option key={index} value={index}>Día {index+1}</option>)}
  </select></label>
  <ul>{meals.map(({field,label,recipe})=><li key={field}>
   <strong>{label}: </strong>{recipe? <button type="button" className="secondaryBtn" onClick={()=>onViewRecipe(recipe)}>{recipe.name} — Ver ficha</button> : <span>No disponible con tus exclusiones. Consulta otra opción en el recetario.</span>}
  </li>)}</ul>
  <small>Algunas propuestas usan fichas ya existentes del catálogo compatible. No se modifica tu agenda ni se añaden comidas automáticamente.</small>
 </details>;
}
