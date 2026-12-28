"use client";

import {useEffect, useRef, useState} from 'react';
import ReadingControls from './ReadingControls';
import ExerciseVideo from './ExerciseVideo';
import {EXERCISE_GUIDES,EXERCISE_SOURCES} from '../lib/exercise-foundation.mjs';
import {advanceBeginnerSession, beginnerSessionView, createBeginnerSession} from '../lib/exercise-beginner-view.mjs';
import {BEGINNER_PLANS} from '../lib/exercise-beginner-catalogue.mjs';
import {mobilityMinutes} from '../lib/seated-routine.mjs';

const planNames = ['Movimiento general','Equilibrio y coordinación','Movilidad y fuerza con apoyo'];
const stages = ['Calentamiento', 'Bloque principal', 'Bloque principal', 'Bloque principal', 'Vuelta a la calma'];

export default function BeginnerRoutine({profile={}, mode='empezar', readinessStatus='incomplete', onPreferencesChange, onSave}) {
  const startingPlans = BEGINNER_PLANS.filter(plan => plan.mode === mode);
  const blocked = mode==='mejorar' && ['stop','rest','incomplete'].includes(readinessStatus);
  const [session, setSession] = useState(() => createBeginnerSession(startingPlans[0].id));
  const [rest, setRest] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeVideo, setActiveVideo] = useState(false);
  const [minutes, setMinutes] = useState('');
  const [notice, setNotice] = useState('');
  const saved = useRef(false);
  const view = beginnerSessionView(session);
  const sourceGuide=EXERCISE_GUIDES.find(guide=>guide.id===view.exercise?.sourceGuideId);

  useEffect(() => {
    if(blocked && ['exercise','rest'].includes(view.phase)){setPaused(true);setActiveVideo(false);}
  }, [blocked,view.phase]);

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden && ['exercise', 'rest'].includes(view.phase)) {setPaused(true);setActiveVideo(false);}
    }
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, [view.phase]);

  const resting=view.phase==='rest'&&!paused&&!blocked&&rest>0;
  useEffect(() => {
    if(!resting)return;
    const timer=window.setInterval(()=>setRest(value=>Math.max(0,value-1)),1000);
    return ()=>window.clearInterval(timer);
  }, [resting]);

  function completeMovement() {
    setActiveVideo(false);
    setRest(view.restSeconds);
    setSession(advanceBeginnerSession(session, 'complete'));
  }

  function reset() {
    setSession(createBeginnerSession(session.planId, {restSeconds:view.restSeconds, repetitions:view.repetitions}));
    setPaused(false);
    setActiveVideo(false);
    setRest(0);
    setMinutes('');
    setNotice('');
    saved.current = false;
  }

  function save() {
    if (saved.current || !onSave) return;
    const value = mobilityMinutes(minutes);
    if (value === null) {
      setNotice('Indica entre 0,5 y 60 minutos de movimiento.');
      return;
    }
    saved.current = true;
    onSave(value, 'Rutina de principiante');
    setNotice('Actividad guardada en tu historial.');
  }

  const active = ['exercise', 'rest'].includes(view.phase);
  return <details className="seatedRoutine" onToggle={event => {
    if (!event.currentTarget.open && active) {setPaused(true);setActiveVideo(false);}
  }}>
    <summary>Mi primera rutina de principiante</summary>
    <section aria-label="Primera rutina de principiante">
      <p>Prepara una silla estable, una pared y espacio para dar unos pasos. Si notas dolor o mareo, detente.</p>
      <p>Sesiones orientativas; la selección de modo no aumenta automáticamente la carga ni exige una duración. Si un paso no es seguro, termina la sesión y elige una alternativa.</p>
      {blocked && <p role="alert">Completa la revisión de cómo te has encontrado antes de iniciar una rutina en modo Mejorar.</p>}
      {view.controls.canStart && <>
        <label>Sesión de principiante <select aria-label="Sesión de principiante" value={session.planId}
          onChange={event => setSession(createBeginnerSession(event.target.value, {restSeconds:view.restSeconds, repetitions:view.repetitions}))}>
          {startingPlans.map((plan,index)=><option key={plan.id} value={plan.id}>{planNames[index]}</option>)}
        </select></label>
        <ol className="seatedOutline">
          {session.exercises.map((item, index) => <li key={item.id}>
            <b>{item.title}</b><span>{stages[index]}</span>
          </li>)}
        </ol>
        <label>Descanso entre pasos <select value={view.restSeconds} onChange={event => {
          setSession(createBeginnerSession(session.planId, {restSeconds: Number(event.target.value), repetitions:view.repetitions}));
        }}>
          {[30, 60, 90, 120].map(seconds => <option key={seconds} value={seconds}>{seconds} segundos</option>)}
        </select></label>
        <button type="button" disabled={blocked} onClick={() => setSession(advanceBeginnerSession(session, 'start'))}>Comenzar rutina</button>
      </>}
      {active && <div className="seatedStage">
        <p role="status">{paused ? 'Rutina en pausa' : view.phase === 'rest' ? 'Pausa entre pasos' : stages[session.exerciseIndex]} · {view.progress.completed} de {view.progress.total} pasos completados</p>
        {view.phase === 'rest' ? <>
          <p className="seatedClock" role="timer" aria-label="Descanso restante">{rest} s</p>
          <p>{rest ? 'Respira con calma.' : 'El descanso previsto ha terminado. Retoma cuando te encuentres preparado/a.'}</p>
          <button type="button" onClick={() => setRest(value => value + 30)}>Añadir 30 segundos</button>
          <button type="button" disabled={blocked || paused || rest > 0} onClick={() => setSession(advanceBeginnerSession(session, 'next'))}>Continuar</button>
        </> : <>
          <h3>{view.exercise.title}</h3>
          <p>Material: {view.exercise.equipment}</p>
          <ol>{view.exercise.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <p>{view.exercise.adaptation}</p>
          {sourceGuide?<>
            {!paused&&<ExerciseVideo key={sourceGuide.id} guide={sourceGuide} active={activeVideo} onToggle={()=>setActiveVideo(value=>!value)}/>}
            <small>Referencia técnica: <a href={EXERCISE_SOURCES[sourceGuide.source].url} target="_blank" rel="noreferrer">{EXERCISE_SOURCES[sourceGuide.source].name}</a>.</small>
          </>:<small>Propuesta escrita: demostración audiovisual y revisión específica pendientes.</small>}
          {!paused && <ReadingControls key={view.exercise.id} title={view.exercise.title}
            summary={view.exercise.adaptation} steps={view.exercise.steps}
            preferredRate={profile.readingRate}
            onRateChange={readingRate => onPreferencesChange?.({readingRate})}/>}
          <button type="button" disabled={blocked || paused} onClick={completeMovement}>Completar paso</button>
        </>}
        <div className="seatedButtons">
          <button type="button" disabled={blocked} onClick={() => {setActiveVideo(false);setPaused(value => !value);}}>{paused ? 'Reanudar rutina' : 'Pausar rutina'}</button>
          <button type="button" onClick={() => {setActiveVideo(false);setSession(advanceBeginnerSession(session, 'stop'));}}>Terminar por hoy</button>
        </div>
      </div>}
      {view.phase === 'finished' && <div className="seatedFinish">
        <h3>Sesión terminada</h3>
        <p>Has completado {view.progress.completed} de {view.progress.total} pasos. Si quieres guardar la actividad, indica los minutos de movimiento sin contar las pausas.</p>
        <label>Minutos realizados <input value={minutes} inputMode="decimal" disabled={saved.current}
          onChange={event => setMinutes(event.target.value)}/></label>
        <div className="seatedButtons">
          <button type="button" disabled={saved.current || !onSave} onClick={save}>Guardar minutos</button>
          <button type="button" onClick={reset}>Preparar otra sesión</button>
        </div>
        {notice && <p role="status">{notice}</p>}
      </div>}
    </section>
  </details>;
}
