import { OPPOSITION_EXERCISES, OPPOSITION_PLANS } from './exercise-oppositions-catalogue.mjs';

// Educational workout prescriptions, not official examination marks.
const GROUPS = Object.freeze({
 calentamiento:{kind:'time',workSeconds:60,restSeconds:15,sets:1},
 resistencia:{kind:'time',workSeconds:180,restSeconds:60,sets:1},
 agilidad:{kind:'time',workSeconds:45,restSeconds:60,sets:2},
 fuerza:{kind:'reps',repetitions:8,restSeconds:75,sets:2},
 tronco:{kind:'time',workSeconds:25,restSeconds:60,sets:2},
 coordinacion:{kind:'time',workSeconds:45,restSeconds:30,sets:2},
 'vuelta-calma':{kind:'time',workSeconds:60,restSeconds:15,sets:1}
});
const MODES = Object.freeze({empezar:{factor:0.75,sets:1},mantener:{factor:1,sets:2},mejorar:{factor:1.2,sets:3}});
const byId = new Map(OPPOSITION_EXERCISES.map(e=>[e.id,e]));
export function oppositionExerciseDose(exerciseId,mode='empezar'){
 const exercise=byId.get(exerciseId);
 if(!exercise) throw new RangeError('Unknown exercise');
 const config=MODES[mode];
 if(!config) throw new RangeError('Unknown training mode');
 const base=GROUPS[exercise.category];
 if(!base) throw new RangeError('Unknown training category');
 const sets=base.sets===1?1:config.sets;
 return Object.freeze({kind:base.kind,sets,restSeconds:base.restSeconds,
  ...(base.kind==='time'?{workSeconds:Math.max(15,Math.round(base.workSeconds*config.factor/5)*5)}:{repetitions:Math.max(4,Math.round(base.repetitions*config.factor))}),
  intensity:'Técnica controlada, sin buscar el máximo',
  stopRule:'Detener ante dolor agudo, mareo, dolor torácico o dificultad respiratoria anormal.'});
}
export function oppositionWorkout(planId){
 const plan=OPPOSITION_PLANS.find(p=>p.id===planId);
 if(!plan) throw new RangeError('Unknown opposition plan');
 return {
  id:plan.id,corps:plan.corps,mode:plan.mode,estimatedMinutes:plan.estimatedMinutes,
  sections:plan.sections.map(section=>({
   phase:section.phase,targetMinutes:section.minutes,
   exercises:section.exerciseIds.map(id=>({
    id,title:byId.get(id).title,instruction:byId.get(id).instruction,
    adaptation:byId.get(id).adaptation,dose:oppositionExerciseDose(id,plan.mode),
    image:null,video:null,mediaStatus:'pending-original-demonstration'
   }))
  })),
  note:'Duraciones orientativas. Los tiempos de trabajo y descanso pueden no sumar el objetivo total; adaptar pausas sin forzar.',
  officialStandardsVerified:false
 };
}
export function oppositionMediaChecklist(){
 return OPPOSITION_EXERCISES.map(e=>({id:e.id,title:e.title,
  imageRequired:true,videoRequired:true,techniqueReviewRequired:true,
  imageReady:false,videoReady:false}));
}

