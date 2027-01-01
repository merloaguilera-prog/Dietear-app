import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS} from './exercise-intermediate-catalogue.mjs';
import {routineReference} from './exercise-routine-references.mjs';

const byId=new Map(INTERMEDIATE_EXERCISES.map(e=>[e.id,e]));
const doseByGroup={
 calentamiento:{seconds:75,rest:15,sets:1},
 'fuerza-piernas':{seconds:50,rest:45,sets:2},
 'fuerza-superior':{seconds:50,rest:45,sets:2},
 cardio:{seconds:150,rest:45,sets:1},
 equilibrio:{seconds:60,rest:30,sets:2},
 'vuelta-calma':{seconds:75,rest:15,sets:1}
};
// Editorial estimates only. Choosing mejorar must not increase time or sets automatically.
const modeFactor={empezar:0.8,mantener:1,mejorar:1};
export function intermediateSessionPlan(planId){
 const plan=INTERMEDIATE_PLANS.find(p=>p.id===planId);
 if(!plan) throw new RangeError('Unknown intermediate plan');
 const factor=modeFactor[plan.mode];
 const sections=plan.sections.map(section=>({
  name:section.name,exercises:section.exerciseIds.map(id=>{
   const exercise=byId.get(id);
   const dose=doseByGroup[exercise.group];
   const sets=dose.sets;
   const workSeconds=Math.round(dose.seconds*factor/5)*5;
   return {id,title:exercise.title,group:exercise.group,instruction:exercise.instruction,
    adaptation:exercise.adaptation,sets,workSeconds,restSeconds:dose.rest,
    totalSeconds:sets*workSeconds+Math.max(0,sets-1)*dose.rest,
    techniqueReview:exercise.reviewStatus,image:null,video:null,
    reference:routineReference('intermedio',id)};
  })
 }));
 const totalSeconds=sections.flatMap(s=>s.exercises).reduce((sum,e)=>sum+e.totalSeconds,0);
 return {id:plan.id,mode:plan.mode,requiresReadinessCheck:plan.mode==='mejorar',sections,totalSeconds,
  calculatedMinutes:Math.round(totalSeconds/60*10)/10,
  advertisedRangeMinutes:plan.durationRangeMinutes,
  inAdvertisedRange:totalSeconds>=plan.durationRangeMinutes[0]*60&&totalSeconds<=plan.durationRangeMinutes[1]*60,
  note:'Estimación editorial de trabajo y descansos entre series; no incluye cambios de material ni pausas adicionales. No es una duración prescrita; no se debe acelerar la técnica para alcanzar el tiempo.'};
}
export function intermediateReadinessAudit(planId){
 const session=intermediateSessionPlan(planId);
 const exercises=session.sections.flatMap(s=>s.exercises);
 const warnings=[];
 if(!session.inAdvertisedRange) warnings.push('La duración calculada no coincide con el rango anunciado');
 if(exercises.some(e=>e.techniqueReview!=='reviewed')) warnings.push('Revisión técnica editorial pendiente');
 if(exercises.some(e=>!e.image||!e.video)) warnings.push('Demostraciones visuales pendientes');
 return {ready:warnings.length===0,warnings,calculatedMinutes:session.calculatedMinutes,advertisedRangeMinutes:session.advertisedRangeMinutes};
}

