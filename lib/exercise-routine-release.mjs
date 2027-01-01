import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS} from './exercise-intermediate-catalogue.mjs';
import {intermediateSessionPlan} from './exercise-intermediate-workouts.mjs';
import {ADVANCED_EXERCISES,ADVANCED_ROUTINES} from './exercise-advanced-catalogue.mjs';
import {routineReferenceCoverage} from './exercise-routine-references.mjs';

// Technical checks only. Editorial review must be independent of structural tests.
const phases=['calentamiento','principal','vuelta-calma'];
const modes=['empezar','mantener','mejorar'];
const configs={
 intermedio:{count:30,groups:['fuerza-piernas','fuerza-superior','cardio','equilibrio']},
 avanzado:{count:20,groups:['fuerza','resistencia']}
};

export function auditRoutineStructure(level,exercises,plans){
 const config=Object.hasOwn(configs,level)?configs[level]:null;
 if(!config||!Array.isArray(exercises)||!Array.isArray(plans))return ['Invalid catalogue'];
 const errors=[],byId=new Map(),planIds=new Set();
 for(const e of exercises){
  if(!e||typeof e.id!=='string'||!e.id.trim()||byId.has(e.id)){errors.push('Invalid or duplicate exercise ID');continue;}
  byId.set(e.id,e);
  if(!['calentamiento',...config.groups,'vuelta-calma'].includes(e.group))errors.push(e.id+': invalid group');
  if(!['title','instruction','adaptation'].every(field=>typeof e[field]==='string'&&e[field].trim()))errors.push(e.id+': missing instructional text');
 }
 if(exercises.length!==config.count||byId.size!==config.count)errors.push('Unexpected exercise count');
 if(plans.length!==9)errors.push('Unexpected plan count');
 for(const mode of modes)if(plans.filter(p=>p?.mode===mode).length!==3)errors.push('Expected three plans for '+mode);
 for(const p of plans){
  if(!p||typeof p.id!=='string'||!p.id.startsWith(level+'-')||planIds.has(p.id)){errors.push('Invalid or duplicate plan ID');continue;}
  planIds.add(p.id);
  if(!modes.includes(p.mode))errors.push(p.id+': invalid mode');
  if(level==='avanzado'&&p.requiresReadinessCheck!==(p.mode==='mejorar'))errors.push(p.id+': invalid readiness requirement');
  if(!Array.isArray(p.sections)||p.sections.map(s=>s?.name).join('|')!==phases.join('|')){errors.push(p.id+': invalid phase order');continue;}
  const used=new Set();
  for(const s of p.sections){
   if(!Array.isArray(s.exerciseIds)||s.exerciseIds.length===0){errors.push(p.id+': empty phase');continue;}
   for(const id of s.exerciseIds){
    const e=byId.get(id);
    if(!e){errors.push(p.id+': unknown exercise '+id);continue;}
    if(used.has(id))errors.push(p.id+': repeated exercise '+id);
    used.add(id);
    if(!(s.name==='principal'?config.groups.includes(e.group):e.group===s.name))errors.push(p.id+': wrong phase for '+id);
   }
  }
 }
 return errors;
}

// No public workout is returned from pending editorial data. Avoid turning a
// successful unit test or a self-assessment into release authorization.
export function routineReleaseStatus(level){
 if(!Object.hasOwn(configs,level))return {ready:false,technicalErrors:['Unknown level'],blockers:['Unknown level']};
 const intermediate=level==='intermedio';
 const exercises=intermediate?INTERMEDIATE_EXERCISES:ADVANCED_EXERCISES;
 const plans=intermediate?INTERMEDIATE_PLANS:ADVANCED_ROUTINES;
 const technicalErrors=auditRoutineStructure(level,exercises,plans);
 if(intermediate&&!technicalErrors.length){
  for(const p of plans)if(!intermediateSessionPlan(p.id).inAdvertisedRange)technicalErrors.push(p.id+': inconsistent duration estimate');
 }
 const pendingExerciseCount=exercises.filter(e=>e.reviewStatus!=='reviewed').length;
 const blockers=[];
 if(pendingExerciseCount)blockers.push('Revisión técnica editorial pendiente');
 // Release is intentionally fail-closed until these capabilities exist.
 blockers.push('Demostraciones y adaptación verificadas pendientes','Integración y validación de sesiones pendientes');
 if(!intermediate)blockers.push('Tiempos, descansos y volumen pendientes de revisión');
 return {ready:false,technicalErrors,blockers,pendingExerciseCount,exerciseCount:exercises.length,planCount:plans.length,referenceCoverage:routineReferenceCoverage(level,exercises)};
}
