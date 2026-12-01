"use client";
import {useEffect,useReducer,useRef,useState} from 'react';
import ReadingControls from './ReadingControls';
import {EXERCISE_SOURCES} from '../lib/exercise-foundation.mjs';
import {MOBILITY_DAYS,MOBILITY_ROUTINES,MOBILITY_REPETITIONS,MOBILITY_RESTS,mobilityPlan,seatedRoutine,emptySeatedSession,seatedSessionReducer,mobilityMinutes} from '../lib/seated-routine.mjs';

const seatedPhotoGuide = 'https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/chair-based-exercises';
const seatedDemonstrations = {
 'movilidad-sentada': {name:'hombros',seconds:140},
 'tobillos-sentada': {name:'tobillos',seconds:710},
 'apertura-pecho': {name:'apertura del pecho',seconds:242},
};

function SeatedDemonstration({movementId}) {
 const demonstration=seatedDemonstrations[movementId];
 if(!demonstration)return null;
 return <aside aria-label={`Demostración de ${demonstration.name}`}>
  <p>British Heart Foundation muestra una variante sentada. Para seguir tu rutina en DIETEAR, usa los pasos y el ritmo indicados arriba.</p>
  <ul>
   <li><a href={`https://www.youtube.com/watch?v=bAsTJg24gck&t=${demonstration.seconds}s`} target="_blank" rel="noreferrer">Ver vídeo de {demonstration.name} (abre otra página)</a></li>
   <li><a href={seatedPhotoGuide} target="_blank" rel="noreferrer">Ver guía con fotos (en inglés, abre otra página)</a></li>
  </ul>
 </aside>;
}

export default function SeatedRoutine({profile,onPreferencesChange,onSave,mode,readinessStatus}) {
 const plan=mobilityPlan(profile.mobilityPlan);
 const [session,dispatch]=useReducer(seatedSessionReducer,undefined,emptySeatedSession);
 const [minutes,setMinutes]=useState(''),[saved,setSaved]=useState(false),[notice,setNotice]=useState('');
 const saving=useRef(false),stageHeading=useRef(null),previousStage=useRef('');
 const [routine,setRoutine]=useState('completa');
 const [sessionPlan,setSessionPlan]=useState(null);
 const stages=seatedRoutine(sessionPlan||plan,routine),stage=stages[session.step];
 const active=['running','paused'].includes(session.status);
 const blocked=mode==='mejorar'&&['stop','rest','incomplete'].includes(readinessStatus);
 const stageKey=`${session.status==='idle'?'idle':session.status==='finished'?'finished':session.phase+'-'+session.step}`;
 function send(type){dispatch({type,now:Date.now(),plan:sessionPlan||plan,routine});}
 function change(patch){onPreferencesChange?.({mobilityPlan:{...plan,...patch}});}
 useEffect(()=>{
  if(session.status!=='running')return;
  const timer=window.setInterval(()=>dispatch({type:'tick',now:Date.now()}),250);
  return ()=>window.clearInterval(timer);
 },[session.status]);
 useEffect(()=>{
  const pause=()=>{if(document.hidden)dispatch({type:'pause',now:Date.now()});};
  document.addEventListener('visibilitychange',pause);
  return ()=>document.removeEventListener('visibilitychange',pause);
 },[]);
 useEffect(()=>{if(blocked)dispatch({type:'pause',now:Date.now()});},[blocked]);
 useEffect(()=>{
  if(previousStage.current&&previousStage.current!==stageKey){
   stageHeading.current?.focus({preventScroll:true});
   stageHeading.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  previousStage.current=stageKey;
 },[stageKey]);
 function start(){if(blocked)return;setSessionPlan(plan);setNotice('');send('start');}
 function reset(){send('reset');setSessionPlan(null);setMinutes('');setSaved(false);saving.current=false;setNotice('');}
 function save(){
  const value=mobilityMinutes(minutes);
  if(session.status!=='finished'||saving.current||!onSave)return;
  if(value===null){setNotice('Indica entre 0,5 y 60 minutos realizados, sin contar las pausas.');return;}
  saving.current=true;onSave(value);setSaved(true);setNotice('Actividad guardada. Puedes verla en tu historial y en el informe semanal.');
 }
 return <details className="seatedRoutine" onToggle={event=>{if(!event.currentTarget.open)send('pause');}}>
  <summary>Mi rutina sentada · movilidad suave</summary>
  <section aria-label="Rutina de movilidad sentada">
   <p>Elige una sesión breve o combina hasta seis movimientos de hombros, pecho, tronco, cadera, rodillas y tobillos. Solo necesitas una silla estable, sin ruedas.</p>
   <p>Esta propuesta es general. Si necesitas rehabilitación o tienes restricciones de movimiento, sigue la pauta de tu profesional. Ante dolor o mareo, detente.</p>
   <fieldset disabled={session.status!=='idle'} className="seatedSettings"><legend>Elige tu sesión y tu ritmo</legend>
    <label>Sesión sentada<select value={routine} onChange={event=>setRoutine(event.target.value)}>{Object.entries(MOBILITY_ROUTINES).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
    <label>Repeticiones por movimiento<select aria-label="Repeticiones por movimiento" value={plan.repetitions} onChange={event=>change({repetitions:Number(event.target.value)})}>{MOBILITY_REPETITIONS.map(value=><option key={value} value={value}>{value}{value===1?' · la opción más suave':''}</option>)}</select></label>
    <label>Descanso entre movimientos<select aria-label="Descanso entre movimientos" value={plan.restSeconds} onChange={event=>change({restSeconds:Number(event.target.value)})}>{MOBILITY_RESTS.map(value=><option key={value} value={value}>{value} segundos</option>)}</select></label>
    <p>Empieza por pocas repeticiones. Puedes reducir el recorrido, omitir un movimiento o descansar más. Aumenta una sola cosa cuando la práctica te resulte cómoda.</p>
   </fieldset>
   <fieldset className="seatedDays"><legend>Días que prefieres practicar</legend><div>{MOBILITY_DAYS.map((day,index)=><label key={day}><input type="checkbox" checked={plan.days.includes(index)} onChange={()=>change({days:plan.days.includes(index)?plan.days.filter(value=>value!==index):[...plan.days,index]})}/>{day}</label>)}</div><p>{plan.days.length?`Tu propuesta semanal: ${plan.days.map(day=>MOBILITY_DAYS[day]).join(', ')}. Los demás días quedan libres.`:'Sin días elegidos. Puedes practicar cuando te venga bien.'}</p><small>Elegir días organiza tu semana; registra la actividad después de realizarla.</small></fieldset>
   {session.status==='idle'&&<><ol className="seatedOutline">{stages.map(item=><li key={item.id}><b>{item.title}</b><span>{item.amount}</span></li>)}</ol><button type="button" disabled={blocked} onClick={start}>Comenzar mi rutina sentada</button>{blocked&&<p role="status">Revisa las respuestas de «Mejorar» antes de comenzar. Si hay dolor o mareo, no continúes.</p>}</>}
   {active&&<div className="seatedStage">
    <p className="seatedEyebrow">{session.phase==='rest'?'Pausa entre movimientos':`Paso ${session.step+1} de ${stages.length}`}</p>
    <h3 ref={stageHeading} tabIndex={-1}>{session.phase==='rest'?'Descansa a tu ritmo':stage.title}</h3>
    {session.phase==='rest'?<><p className="seatedClock" role="timer" aria-label="Descanso restante">{Math.ceil(session.restMs/1000)} s</p><p>{session.restMs?'Puedes prolongar esta pausa si lo necesitas.':'El descanso previsto ha terminado. Continúa solo cuando te encuentres preparado/a.'}</p><p>Después: {stages[session.step+1].title}.</p></>:<><p><b>{stage.amount}</b></p><ol>{stage.steps.map(step=><li key={step}>{step}</li>)}</ol>{stage.adaptations&&<p><b>Más suave:</b> {stage.adaptations.join(' ')}</p>}
     <SeatedDemonstration movementId={stage.id}/>
     {session.status==='running'&&<ReadingControls key={stage.id} title={'rutina sentada: '+stage.title} summary={`${stage.title}. ${stage.amount}. ${stage.adaptations?.join(' ')||''}`} steps={stage.steps} preferredRate={profile.readingRate} onRateChange={readingRate=>onPreferencesChange?.({readingRate})}/>}
     {stage.source&&<small>Referencia: <a href={EXERCISE_SOURCES[stage.source].url} target="_blank" rel="noreferrer">{EXERCISE_SOURCES[stage.source].name}</a>.</small>}
    </>}
    {session.status==='paused'&&<p role="status">Rutina en pausa. Retómala cuando quieras.</p>}
    <div className="seatedButtons">
     {session.status==='running'?<button type="button" onClick={()=>send('pause')}>Pausar rutina</button>:<button type="button" disabled={blocked} onClick={()=>send('resume')}>Reanudar rutina</button>}
     {session.phase==='rest'&&<button type="button" onClick={()=>send('extend')}>Añadir 30 segundos de descanso</button>}
     <button type="button" disabled={session.status!=='running'||blocked} onClick={()=>send('next')}>{session.phase==='rest'?'Continuar cuando esté preparado/a':session.step===0?'Estoy preparado/a':session.step===stages.length-1?'Completar rutina':'Pasar al descanso'}</button>
     <button type="button" onClick={()=>send('finish')}>Terminar por hoy</button>
    </div>
   </div>}
   {session.status==='finished'&&<div className="seatedFinish"><h3 ref={stageHeading} tabIndex={-1}>Has terminado por hoy</h3><p>Si has realizado actividad, indica solo los minutos de movimiento, sin contar las pausas.</p><label>Minutos realizados<input type="text" inputMode="decimal" value={minutes} disabled={saved} onChange={event=>setMinutes(event.target.value)} placeholder="Ej.: 3,5"/></label><div className="seatedButtons"><button type="button" disabled={saved||!onSave} onClick={save}>{saved?'Actividad guardada':'Guardar minutos realizados'}</button><button type="button" onClick={reset}>Preparar otra sesión</button></div><p>Puedes salir sin registrar o guardar solo lo que hayas hecho, aunque no completes todos los movimientos.</p></div>}
   {notice&&<p role="status">{notice}</p>}
   <small>Secuencia propia basada en las guías de <a href="https://www.nhs.uk/live-well/exercise/sitting-exercises/" target="_blank" rel="noreferrer">ejercicio sentado del NHS</a>, consultadas el 01/12/2026. Puedes mantener el mismo ritmo; no hay cambios automáticos de dificultad.</small>
  </section>
 </details>;
}
