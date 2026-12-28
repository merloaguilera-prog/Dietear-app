import { createBeginnerSession, advanceBeginnerSession, summarizeBeginnerSession } from './exercise-beginner-session.mjs';

// UI-facing adapter; deliberately no browser, microphone or storage dependencies.
export function beginnerSessionView(session) {
  const exercise = session.exercises[session.exerciseIndex] ?? null;
  return {
    title: 'Principiante',
    mode: session.mode,
    phase: session.phase,
    progress: { completed: session.completedIds.length, total: session.exercises.length },
    exercise: exercise && {
      id: exercise.id, title: exercise.title, position: exercise.position, sourceGuideId: exercise.sourceGuideId,
      steps: [...exercise.steps], adaptation: exercise.adaptation,
      equipment: exercise.equipment
    },
    controls: {
      canStart: session.phase === 'ready',
      canComplete: session.phase === 'exercise',
      canContinue: session.phase === 'rest',
      canStop: session.phase !== 'finished'
    },
    restSeconds: session.restSeconds,
    repetitions: session.repetitions,
    summary: summarizeBeginnerSession(session)
  };
}

export function beginnerNarrationText(session) {
  const view = beginnerSessionView(session);
  if (view.phase === 'finished') return 'Sesión finalizada. Has completado ' + view.progress.completed + ' ejercicios.';
  if (view.phase === 'rest') return 'Descansa ' + view.restSeconds + ' segundos. Continúa cuando estés preparado.';
  if (!view.exercise) return '';
  return [view.exercise.title, ...view.exercise.steps, 'Adaptación: ' + view.exercise.adaptation].join('. ');
}

export { createBeginnerSession, advanceBeginnerSession };
