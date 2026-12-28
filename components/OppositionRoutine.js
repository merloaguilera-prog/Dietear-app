"use client";
import {useEffect,useRef,useState} from 'react';
import {OPPOSITION_CORPS} from '../lib/exercise-oppositions-catalogue.mjs';
import {oppositionPreparation,oppositionStartAllowed,PHASE_NAMES} from '../lib/exercise-oppositions-view.mjs';
import {EXERCISE_GUIDES} from '../lib/exercise-foundation.mjs';
import {mobilityMinutes} from '../lib/seated-routine.mjs';
import ExerciseVideo from './ExerciseVideo';

export default function OppositionRoutine({mode='empezar',readinessStatus='incomplete',onSave}){
 const [corps,setCorps]=useState(OPPOSITION_CORPS[0].id),[index,setIndex]=useState(0),[phase,setPhase]=useState('ready');
 const [paused,setPaused]=useState(false),[activeVideo,setActiveVideo]=useState(false),[minutes,setMinutes]=useState(''),[notice,setNotice]=useState('');
 const saved=useRef(false),plan=oppositionPreparation(corps,mode),step=plan.steps[index];
 const allowed=oppositionStartAllowed(mode,readinessStatus),active=phase==='step'||phase==='rest';
 const guide=EXERCISE_GUIDES.find(item=>item.id===step?.sourceGuideId);
 function pause(){setPaused(true);setActiveVideo(false);}
 useEffect(()=>{if(!allowed&&active){setPaused(true);setActiveVideo(false);}},[allowed,active]);
 useEffect(()=>{function hidden(){if(document.hidden&&active){setPaused(true);setActiveVideo(false);}}document.addEventListener('visibilitychange',hidden);return()=>document.removeEventListener('visibilitychange',hidden);},[active]);
 function reset(){setIndex(0);setPhase('ready');setPaused(false);setActiveVideo(false);setMinutes('');setNotice('');saved.current=false;}
 function finish(){setActiveVideo(false);setPaused(false);setPhase('finished');}
 function complete(){setActiveVideo(false);if(index===plan.steps.length-1)finish();else setPhase('rest');}
 function save(){if(saved.current||!onSave)return;const value=mobilityMinutes(minutes);if(value===null){setNotice('Indica entre 0,5 y 60 minutos realmente realizados.');return;}saved.current=true;onSave(value,'Preparación general · '+plan.body.title);setNotice('Actividad guardada.');}
 return <details className="seatedRoutine" onToggle={event=>{if(!event.currentTarget.open&&active)pause();}}>
  <summary>Mi preparación para oposiciones</summary>
  <section aria-label="Preparación general para oposiciones">
   <p>Recorrido de familiarización, no simulacro ni plan individual. La técnica específica y la convocatoria necesitan revisión. No hay mínimos, clasificación ni aumento automático de carga.</p>
   <label>Cuerpo al que te presentas <select aria-label="Cuerpo al que te presentas" disabled={phase!=='ready'} value={corps} onChange={event=>{setCorps(event.target.value);setIndex(0);}}>{OPPOSITION_CORPS.map(body=><option key={body.id} value={body.id}>{body.title}</option>)}</select></label>
   <p>{plan.notice}</p>
   {!allowed&&<p role="alert">Completa la revisión de esfuerzo, fatiga y molestias antes de iniciar el modo Mejorar.</p>}
   {phase==='ready'&&<><details><summary>Ver movimientos de preparación general ({plan.steps.length})</summary><ol className="seatedOutline">{plan.steps.map((item,i)=><li key={i}><b>{item.title}</b><span>{PHASE_NAMES[item.phase]}</span></li>)}</ol></details><p>Practica solo los movimientos que conoces, sin buscar el máximo. Elige la alternativa o termina si no puedes hacerlos con seguridad.</p><button type="button" disabled={!allowed} onClick={()=>setPhase('step')}>Comenzar preparación</button></>}
   {active&&<div className="seatedStage"><p role="status">{paused?'Preparación en pausa':phase==='rest'?'Descanso voluntario':PHASE_NAMES[step.phase]} · Paso {index+1} de {plan.steps.length}</p>
    {phase==='step'&&<><h3>{step.title}</h3><p>{step.instruction}</p><p><b>Alternativa:</b> {step.adaptation}</p>{guide?<><p>Guía general relacionada, no demostración de prueba oficial.</p><ExerciseVideo guide={guide} active={activeVideo&&!paused&&allowed} onToggle={()=>{if(!paused&&allowed)setActiveVideo(value=>!value);}}/></>:<p>Demostración específica pendiente de revisión.</p>}<button type="button" disabled={paused||!allowed} onClick={complete}>Completar paso</button></>}
    {phase==='rest'&&<><p>Descansa hasta recuperar una respiración cómoda. No necesitas cumplir un cronómetro.</p><button type="button" disabled={paused||!allowed} onClick={()=>{setIndex(value=>value+1);setPhase('step');}}>Continuar cuando esté preparado/a</button></>}
    <div className="exerciseActions"><button type="button" disabled={paused&&!allowed} onClick={()=>paused?setPaused(false):pause()}>{paused?'Reanudar preparación':'Pausar preparación'}</button><button type="button" onClick={finish}>Terminar por hoy</button></div>
   </div>}
   {phase==='finished'&&<><h3>Preparación terminada</h3><p>Se guardan únicamente los minutos que decidas registrar, no la aptitud para una oposición.</p><label>Minutos realizados <input type="text" inputMode="decimal" value={minutes} onChange={event=>setMinutes(event.target.value)} disabled={saved.current}/></label><button type="button" disabled={saved.current||!onSave} onClick={save}>Guardar minutos</button><p role="status">{notice}</p><button type="button" onClick={reset}>Volver a elegir preparación</button></>}
   <details><summary>Consultar técnicas generales ({plan.events.length})</summary><p>Ejemplos de habilidades que podrían exigirse, no listado definitivo de pruebas.</p>{plan.events.map(event=><details key={event.id}><summary>{event.title}</summary><ol>{event.steps.map(item=><li key={item}>{item}</li>)}</ol><p><b>Alternativa inicial:</b> {event.beginnerAdaptation}</p><p><b>Material:</b> {event.equipment.join(', ')}</p><p>{event.safety}</p><p>{event.reminder}</p><small>Demostración específica pendiente de revisión.</small></details>)}</details>
  </section>
 </details>;
}
