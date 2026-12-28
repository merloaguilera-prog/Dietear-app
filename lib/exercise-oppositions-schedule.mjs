import { oppositionWorkout } from './exercise-oppositions-workouts.mjs';

// A schedule uses actual prescribed work/rest, not the editorial target duration.
// Repetition tempo is a planning estimate, not a required pace.
const REP_TEMPO_SECONDS = 4;
export function calculateOppositionSchedule(planId, options={}){
 const workout=oppositionWorkout(planId);
 const tempo=options.repTempoSeconds??REP_TEMPO_SECONDS;
 if(!Number.isFinite(tempo)||tempo<2||tempo>10) throw new RangeError('Invalid repetition tempo');
 const sections=workout.sections.map(section=>{
  const exercises=section.exercises.map(exercise=>{
   const dose=exercise.dose;
   const workSeconds=dose.kind==='time'?dose.workSeconds:dose.repetitions*tempo;
   const totalWorkSeconds=workSeconds*dose.sets;
   // Rest only between sets, never automatically after the last set.
   const totalRestSeconds=dose.restSeconds*Math.max(0,dose.sets-1);
   return {...exercise,workSecondsPerSet:workSeconds,totalWorkSeconds,totalRestSeconds,totalSeconds:totalWorkSeconds+totalRestSeconds};
  });
  const actualSeconds=exercises.reduce((sum,e)=>sum+e.totalSeconds,0);
  return {...section,exercises,actualSeconds,actualMinutes:Math.round(actualSeconds/60*10)/10};
 });
 const totalSeconds=sections.reduce((sum,s)=>sum+s.actualSeconds,0);
 return {...workout,sections,totalSeconds,calculatedMinutes:Math.round(totalSeconds/60*10)/10,
  durationMatchesTarget:totalSeconds>=workout.estimatedMinutes*60,
  disclaimer:'Tiempo calculado de movimientos y descansos entre series; no incluye cambios de material, instrucciones ni pausas adicionales. Nunca acelerar ejercicios para cumplir un tiempo.'};
}
export function oppositionReadinessAudit(planId){
 const schedule=calculateOppositionSchedule(planId);
 const missingMedia=schedule.sections.flatMap(s=>s.exercises).filter(e=>!e.image||!e.video).map(e=>e.id);
 const warnings=[];
 if(!schedule.durationMatchesTarget) warnings.push('La duración calculada es menor que la duración orientativa del plan');
 if(missingMedia.length) warnings.push('Faltan imágenes o vídeos individuales');
 if(!schedule.officialStandardsVerified) warnings.push('Falta verificar requisitos de convocatoria');
 warnings.push('Pendiente revisión de técnica y adecuación individual');
 return {ready:false,calculatedMinutes:schedule.calculatedMinutes,targetMinutes:schedule.estimatedMinutes,missingMedia:[...new Set(missingMedia)],warnings};
}

