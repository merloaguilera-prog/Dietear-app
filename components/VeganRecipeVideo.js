"use client";
import {useState} from 'react';

export default function VeganRecipeVideo({recipe,collection="vegana"}) {
 const [open,setOpen]=useState(false),[failed,setFailed]=useState(false);
 const url='/recetas/'+collection+'/'+recipe.id+'.mp4';
 return <div>
  <button type="button" className="secondaryBtn" aria-expanded={open} onClick={()=>{setOpen(!open);setFailed(false);}}>
   {open?'Cerrar vídeo':'Ver vídeo paso a paso'}
  </button>
  {open&&<div>
   <p>Guía ilustrada sin sonido. Debajo puedes escuchar la preparación con el lector de la receta.</p>
   <video src={url} controls playsInline preload="metadata" width="480" height="480"
    style={{width:'100%',maxWidth:480,height:'auto',aspectRatio:'1'}}
    aria-label={'Vídeo de preparación: '+recipe.name} onError={()=>setFailed(true)}>
    Tu navegador no admite este reproductor.
   </video>
   {failed&&<p role="status">No se ha podido reproducir aquí. Puedes abrir el vídeo directamente o seguir los pasos escritos.</p>}
   <p><a href={url}>Abrir vídeo MP4</a></p>
  </div>}
 </div>;
}
