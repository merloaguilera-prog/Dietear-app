import {EXERCISE_GUIDES} from './exercise-foundation.mjs';
import { BEGINNER_EXERCISES, BEGINNER_PLANS } from './exercise-beginner-catalogue.mjs';

// Pure session state; UI, narration and persistence remain separate adapters.
const guidesById = new Map(EXERCISE_GUIDES.map(guide=>[guide.id,guide]));
const relatedGuideIds={ 'movilidad-tobillos':'tobillos-sentada','marcha-sentada':'cadera-sentada' };
const byId = new Map(BEGINNER_EXERCISES.map(exercise => [exercise.id, exercise]));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createBeginnerSession(planId, options = {}) {
  const plan = BEGINNER_PLANS.find(item => item.id === planId);
  if (!plan) throw new Error('Unknown beginner plan: ' + planId);
  const restSeconds = clamp(Number.isFinite(options.restSeconds) ? Math.round(options.restSeconds) : 60, 30, 120);
  const repetitions = clamp(Number.isFinite(options.repetitions) ? Math.round(options.repetitions) : 3, 1, 5);
  return {
    planId, mode: plan.mode, exerciseIndex: 0, phase: 'ready',
    restSeconds, repetitions, completedIds: [], elapsedSeconds: 0,
    exercises: plan.exerciseIds.map(id => {
      const exercise = byId.get(id);
      if (!exercise) throw new Error('Unknown exercise: ' + id);
      const sourceGuideId=exercise.sourceGuideId||relatedGuideIds[id]||null;
      const guide=guidesById.get(sourceGuideId);
      // Reuse the detailed guide's actual technique, equipment and alternative instead of
      // duplicate generic instructions. Unmatched editorial steps remain explicitly identified.
      return guide?{...exercise,sourceGuideId,steps:[...guide.steps],equipment:guide.equipment,adaptation:guide.adaptations.join(' ')}:{...exercise,sourceGuideId:null,steps:[...exercise.steps]};
    })
  };
}

export function advanceBeginnerSession(session, action, seconds = 0) {
  if (!session || !Array.isArray(session.exercises)) throw new Error('Invalid session');
  if (action === 'tick') {
    if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Invalid elapsed time');
    return session.phase === 'finished' ? session : { ...session, elapsedSeconds: session.elapsedSeconds + seconds };
  }
  if (session.phase === 'finished') return session;
  if (action === 'start' && session.phase === 'ready') return { ...session, phase: 'exercise' };
  if (action === 'complete' && session.phase === 'exercise') {
    const current = session.exercises[session.exerciseIndex];
    const completedIds = [...session.completedIds, current.id];
    const last = session.exerciseIndex === session.exercises.length - 1;
    return { ...session, completedIds, phase: last ? 'finished' : 'rest' };
  }
  if (action === 'next' && session.phase === 'rest')
    return { ...session, exerciseIndex: session.exerciseIndex + 1, phase: 'exercise' };
  if (action === 'stop') return { ...session, phase: 'finished' };
  throw new Error('Invalid transition: ' + session.phase + ' / ' + action);
}

export function summarizeBeginnerSession(session) {
  return {
    planId: session.planId, mode: session.mode,
    completedExercises: session.completedIds.length,
    totalExercises: session.exercises.length,
    minutes: Math.round(session.elapsedSeconds / 60),
    finished: session.phase === 'finished'
  };
}
