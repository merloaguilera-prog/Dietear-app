"use client";

import {useEffect, useRef, useState} from 'react';
import ReadingControls from './ReadingControls';
import {advanceBeginnerSession, beginnerSessionView, createBeginnerSession} from '../lib/exercise-beginner-view.mjs';
import {BEGINNER_PLANS} from '../lib/exercise-beginner-catalogue.mjs';
import {mobilityMinutes} from '../lib/seated-routine.mjs';

const startingPlans = BEGINNER_PLANS.filter(plan => plan.mode === 'empezar');
const planNames = ['Movimiento general','Equilibrio y coordinación','Movilidad y fuerza con apoyo'];
const stages = ['Calentamiento', 'Bloque principal', 'Bloque principal', 'Bloque principal', 'Vuelta a la calma'];

export default function BeginnerRoutine({profile, onPreferencesChange, onSave}) {
  const [session, setSession] = useState(() => createBeginnerSession(startingPlans[0].id));
  const [rest, setRest] = useState(0);
  const [paused, setPaused] = useState(false);
  const [minutes, setMinutes] = useState('');
  const [notice, setNotice] = useState('');
  const saved = useRef(false);
  const view = beginnerSessionView(session);

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden && ['exercise', 'rest'].includes(view.phase)) setPaused(true);
    }
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, [view.phase]);

  useEffect(() => {
    if (view.phase !== 'rest' || paused || rest === 0) return;
    const timeout = window.setTimeout(() => setRest(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timeout);
  }, [view.phase, paused, rest]);

  function completeMovement() {
    setRest(view.restSeconds);
    setSession(advanceBeginnerSession(session, 'complete'));
  }

  function reset() {
    setSession(createBeginnerSession(session.planId, {restSeconds:view.restSeconds, repetitions:view.repetitions}));
    setPaused(false);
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
    onSave(value, 'Rutina de principiante');
    saved.current = true;
    setNotice('Actividad guardada en tu historial.');
  }

  const active = ['exercise', 'rest'].includes(view.phase);
  return <details className="seatedRoutine" onToggle={event => {
    if (!event.currentTarget.open && active) setPaused(true);
  }}>
    <summary>Mi primera rutina de principiante</summary>
    <section aria-label="Primera rutina de principiante">
      <p>Prepara una silla estable, una pared y espacio para dar unos pasos. Si notas dolor o mareo, detente.</p>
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
        <button type="button" onClick={() => setSession(advanceBeginnerSession(session, 'start'))}>Comenzar rutina</button>
      </>}
      {active && <div className="seatedStage">
        <p role="status">{paused ? 'Rutina en pausa' : view.phase === 'rest' ? 'Pausa entre pasos' : stages[session.exerciseIndex]} · {view.progress.completed} de {view.progress.total} pasos completados</p>
        {view.phase === 'rest' ? <>
          <p className="seatedClock" role="timer" aria-label="Descanso restante">{rest} s</p>
          <p>{rest ? 'Respira con calma.' : 'El descanso previsto ha terminado. Retoma cuando te encuentres preparado/a.'}</p>
          <button type="button" onClick={() => setRest(value => value + 30)}>Añadir 30 segundos</button>
          <button type="button" disabled={paused || rest > 0} onClick={() => setSession(advanceBeginnerSession(session, 'next'))}>Continuar</button>
        </> : <>
          <h3>{view.exercise.title}</h3>
          <p>Material: {view.exercise.equipment}</p>
          <ol>{view.exercise.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <p>{view.exercise.adaptation}</p>
          {!paused && <ReadingControls key={view.exercise.id} title={view.exercise.title}
            summary={view.exercise.adaptation} steps={view.exercise.steps}
            preferredRate={profile.readingRate}
            onRateChange={readingRate => onPreferencesChange?.({readingRate})}/>}
          <button type="button" disabled={paused} onClick={completeMovement}>Completar paso</button>
        </>}
        <div className="seatedButtons">
          <button type="button" onClick={() => setPaused(value => !value)}>{paused ? 'Reanudar rutina' : 'Pausar rutina'}</button>
          <button type="button" onClick={() => setSession(advanceBeginnerSession(session, 'stop'))}>Terminar por hoy</button>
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
