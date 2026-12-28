"use client";
import Image from 'next/image';
import {useState} from 'react';
import {EXERCISE_GUIDES,EXERCISE_SOURCES,guidesForLevel} from '../lib/exercise-foundation.mjs';
import {EXERCISE_LEVELS,EXERCISE_MODES,exercisePreferences,progressionAdvice} from '../lib/exercise-preferences.mjs';
import {exerciseCategories,exerciseLoggingKind} from '../lib/exercise-catalog';
import ReadingControls from './ReadingControls';
import SeatedRoutine from './SeatedRoutine';
import BeginnerRoutine from './BeginnerRoutine';
import OppositionRoutine from './OppositionRoutine';
import ExerciseVideo from './ExerciseVideo';

const levels={
 suave:{label:'Movilidad suave',copy:'Opciones sentadas y con apoyo. Puedes filtrar para evitar ejercicios de pie.'},
 inicial:{label:'Inicial',copy:'Primeros pasos con movimiento cómodo y técnica sencilla.'},
 intermedio:{label:'Intermedio',copy:'Fuerza, caminar y movilidad para una práctica que ya conoces.'},
 avanzado:{label:'Avanzado',copy:'Guías de técnica y recuperación. Las cargas y rutinas avanzadas necesitan una planificación individual.'},
 oposiciones:{label:'Oposiciones',copy:'Preparación física general. Este recorrido no es un nivel de intensidad ni una convocatoria oficial.'},
};
const modes={
 empezar:{label:'Empezar',copy:'Prueba un movimiento que puedas realizar con comodidad. Empieza con poco y descansa entre intentos.'},
 mantener:{label:'Mantener',copy:'Repite una práctica que ya controles. Mantener la constancia también cuenta; no tienes que aumentar la dificultad.'},
 mejorar:{label:'Mejorar',copy:'Revisa cómo te has encontrado antes de plantear un ajuste. No hace falta cambiar de nivel para mejorar.'},
};
const positions={'todas':'Todas las posiciones','sentado':'Sentado','de-pie':'De pie','suelo':'En el suelo'};

export default function ExerciseGallery({onChoose,onProfile,onAsk,profile={},onPreferencesChange,onSaveSession}) {
 const {exerciseLevel:level,exerciseMode:mode,exercisePosition:position}=exercisePreferences(profile);
 const [openCategories,setOpenCategories]=useState([]),[selectedGuide,setSelectedGuide]=useState(''),[readiness,setReadiness]=useState({}),[activeVideo,setActiveVideo]=useState('');
 const guides=guidesForLevel(level,position),advice=progressionAdvice(readiness);
 const categories=position==='todas'?exerciseCategories:exerciseCategories.filter(category=>guides.some(guide=>guide.category===category.id));
 function choosePreference(patch){setActiveVideo('');setSelectedGuide('');setOpenCategories([]);setReadiness({});onPreferencesChange?.(patch);}
 function openGuide(guide){
  setActiveVideo('');setSelectedGuide(guide.id);setOpenCategories([guide.category]);
  window.setTimeout(()=>{const target=document.getElementById('exercise-guide-'+guide.id);target?.focus({preventScroll:true});target?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},80);
 }
 function returnToGuides(){setActiveVideo('');const target=document.getElementById('exercise-choice-'+selectedGuide);target?.focus({preventScroll:true});target?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 function toggleCategory(id,open){if(!open)setActiveVideo(current=>EXERCISE_GUIDES.some(guide=>guide.id===current&&guide.category===id)?'':current);setOpenCategories(current=>current.includes(id)===open?current:open?[...current,id]:current.filter(value=>value!==id));}
 return <section className="exerciseGallery" aria-labelledby="exercise-gallery-title">
  <div className="exerciseIntro"><small>MOVERTE TAMBIÉN ES CUIDARTE</small><h2 id="exercise-gallery-title">Encuentra tu forma de moverte</h2><p>Ocho categorías con fotografías diferentes y {EXERCISE_GUIDES.length} guías paso a paso. Elige según tu capacidad y experiencia; la edad no decide tu nivel.</p></div>
  <div className="exerciseLevels" role="group" aria-label="Nivel de las guías">{EXERCISE_LEVELS.map(value=><button type="button" key={value} aria-pressed={level===value} onClick={()=>choosePreference({exerciseLevel:value})}>{levels[value].label}</button>)}</div>
  <p className="exerciseLevelDescription">{levels[level].copy}</p>
  {level==='oposiciones'&&<aside className="exerciseCallout" aria-label="Límites de la preparación de oposiciones"><h3>Tu convocatoria marca las pruebas</h3><p>Comprueba el organismo, cuerpo, especialidad, fecha y bases oficiales antes de organizar tu preparación. Aquí no se publican marcas, baremos ni una garantía de aptitud. La selección y verificación de convocatorias sigue pendiente.</p></aside>}
  <div className="exerciseModes" role="group" aria-label="Objetivo de la práctica">{EXERCISE_MODES.map(value=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>choosePreference({exerciseMode:value})}>{modes[value].label}</button>)}</div>
  <p>{modes[mode].copy}</p>
  {mode==='mejorar'&&<section className="exerciseReadiness" aria-label="Antes de aumentar la dificultad"><h3>Antes de cambiar la dificultad</h3><div className="exerciseQuestions">
   <label>Esfuerzo en tu última práctica<select aria-label="Esfuerzo en tu última práctica" value={readiness.effort||''} onChange={event=>setReadiness(current=>({...current,effort:event.target.value}))}><option value="">Sin valorar</option><option value="facil">Fácil</option><option value="adecuado">Adecuado</option><option value="dificil">Difícil</option></select></label>
   <label>Fatiga actual<select aria-label="Fatiga actual" value={readiness.fatigue||''} onChange={event=>setReadiness(current=>({...current,fatigue:event.target.value}))}><option value="">Sin valorar</option><option value="recuperada">Me encuentro recuperado/a</option><option value="alta">Sigo con mucha fatiga</option></select></label>
   <label>Dolor o mareo al practicar<select aria-label="Dolor o mareo al practicar" value={readiness.discomfort||''} onChange={event=>setReadiness(current=>({...current,discomfort:event.target.value}))}><option value="">Sin valorar</option><option value="no">No</option><option value="si">Sí</option></select></label>
  </div><p role="status">{advice.text}</p><small>Estas respuestas solo orientan esta consulta. No se añaden a tu historial ni cambian tu nivel.</small></section>}
  <label className="exercisePositionFilter">Posición de los ejercicios<select aria-label="Posición de los ejercicios" value={position} onChange={event=>choosePreference({exercisePosition:event.target.value})}>{Object.entries(positions).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
  {level==='suave'&&['todas','sentado'].includes(position)&&<SeatedRoutine key={mode+'-'+position} profile={profile} onPreferencesChange={onPreferencesChange} onSave={onSaveSession} mode={mode} readinessStatus={advice.status}/>}
  {level==='inicial'&&position==='todas'&&<BeginnerRoutine key={mode+'-'+position} profile={profile} mode={mode} readinessStatus={advice.status} onPreferencesChange={onPreferencesChange} onSave={onSaveSession}/>}
  {level==='oposiciones'&&position==='todas'&&<OppositionRoutine key={mode+'-'+position} mode={mode} readinessStatus={advice.status} onSave={onSaveSession}/>}
  <div className="exerciseGuideIndex" role="group" aria-label="Accesos a las guías"><p role="status">{guides.length} {guides.length===1?'guía disponible':'guías disponibles'} · {levels[level].label} · {positions[position]}</p>{guides.length?<div>{guides.map(guide=><button type="button" key={guide.id} id={'exercise-choice-'+guide.id} aria-current={selectedGuide===guide.id?'true':undefined} aria-controls={'exercise-category-'+guide.category} onClick={()=>openGuide(guide)}>{guide.title} →</button>)}</div>:<><p>No hay guías para esta combinación. Puedes cambiar la posición o el nivel.</p><button type="button" onClick={()=>choosePreference({exercisePosition:'todas'})}>Ver todas las posiciones</button></>}</div>
  <div className="exercisePhotoGrid">{categories.map(category=><article key={category.id} className={'exercisePhotoCard'+(openCategories.includes(category.id)?' exercisePhotoCardOpen':'')}>
   <div className="exercisePhoto"><Image src={category.image} alt={category.alt} width={960} height={640} sizes="(max-width:600px) 100vw, (max-width:1000px) 50vw, 33vw" style={{objectFit:'contain'}}/><span>{String(category.number).padStart(2,'0')}</span></div>
   <div className="exerciseCopy"><h3>{category.title}</h3><p>{category.equipment}</p><details id={'exercise-category-'+category.id} open={openCategories.includes(category.id)} onToggle={event=>toggleCategory(category.id,event.currentTarget.open)}><summary>Ver {category.movements.length} movimientos</summary><ol>{category.movements.map(movement=><li key={movement}>{movement}</li>)}</ol>
    {openCategories.includes(category.id)&&guides.filter(guide=>guide.category===category.id && (!guides.some(item=>item.id===selectedGuide&&item.category===category.id)||guide.id===selectedGuide)).map(guide=><section className={'exerciseGuide'+(selectedGuide===guide.id?' exerciseGuideSelected':'')} id={'exercise-guide-'+guide.id} tabIndex={-1} aria-label={'Guía de '+guide.title} key={guide.id}>
     <h4>{guide.title}</h4><p>{guide.goal}</p><p><b>Posición:</b> {guide.positions.map(value=>positions[value]).join(' / ')} · <b>Material:</b> {guide.equipment}</p>
     <ExerciseVideo guide={guide} active={activeVideo===guide.id} onToggle={()=>setActiveVideo(current=>current===guide.id?'':guide.id)}/>
     <ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol><p><b>Práctica y descanso:</b> {guide.practice}</p><p><b>Alternativa:</b> {guide.adaptations.join(' ')}</p>
     <ReadingControls key={selectedGuide} title={guide.title} summary={`${guide.title}. ${guide.goal} Material: ${guide.equipment}. ${guide.practice} Alternativa: ${guide.adaptations.join(' ')}`} steps={guide.steps} preferredRate={profile.readingRate} onRateChange={readingRate=>onPreferencesChange?.({readingRate})}/>
     {selectedGuide===guide.id&&<button type="button" onClick={returnToGuides}>← Elegir otra guía</button>}
     <small>Referencia técnica: <a href={EXERCISE_SOURCES[guide.source].url} target="_blank" rel="noreferrer">{EXERCISE_SOURCES[guide.source].name}</a> · Consultada el 30/11/2026.</small>
    </section>)}
    {!guides.some(guide=>guide.category===category.id)&&<p>No hay una guía paso a paso de esta categoría para tu selección. Los nombres anteriores son ideas de movimiento; elige una de las guías disponibles para consultar instrucciones.</p>}
    <p>La fotografía representa la categoría y no muestra cada postura. Registra solo el tiempo que hayas realizado; abrir una guía no añade actividad.</p><button type="button" onClick={()=>onChoose(exerciseLoggingKind(category.id))}>Registrar minutos realizados →</button></details></div>
  </article>)}</div>
  <p className="exerciseNote">Elige movimientos que conozcas y puedas realizar con comodidad. Si hay dolor o mareo, detente. Si tienes dudas sobre qué ejercicios son adecuados para ti, consulta a un profesional. Estas guías no sustituyen una rutina personal.</p>
  <div className="exerciseActions"><button type="button" onClick={onProfile}>Revisar mis datos y objetivos</button><button type="button" onClick={onAsk}>Consultar mi rutina</button></div>
  <details className="exerciseCredits"><summary>Créditos de las fotografías</summary><p>Fotografías obtenidas de Wikimedia Commons; reducidas y convertidas a WebP. Las personas fotografiadas no patrocinan DIETEAR.</p><ul>{exerciseCategories.map(category=><li key={category.id}>{category.title}: {category.author} · <a href={category.source} target="_blank" rel="noreferrer">Fuente</a> · <a href={category.license} target="_blank" rel="noreferrer">{category.license.includes('/zero/')?'CC0':'CC BY 2.0'}</a></li>)}</ul></details>
 </section>;
}

