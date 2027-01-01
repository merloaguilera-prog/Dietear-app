import {INTERMEDIATE_EXERCISES,INTERMEDIATE_PLANS} from './exercise-intermediate-catalogue.mjs';

// Release gate for editorial plans. This is not a clinical fitness certification.
const expectedGroups=['calentamiento','fuerza-piernas','fuerza-superior','cardio','equilibrio','vuelta-calma'];
const expectedModes=['empezar','mantener','mejorar'];
export function auditIntermediateCatalogue(){
 const errors=[];
 const ids=new Set();
 const groups=new Set();
 for(const exercise of INTERMEDIATE_EXERCISES){
  if(!exercise.id || ids.has(exercise.id)) errors.push('Duplicate or empty exercise ID: '+exercise.id);
  ids.add(exercise.id);groups.add(exercise.group);
  for(const field of ['title','instruction','adaptation','reviewStatus'])
   if(typeof exercise[field]!=='string'||exercise[field].trim().length<12) errors.push(exercise.id+': missing or too short '+field);
  if(exercise.reviewStatus!=='reviewed') errors.push(exercise.id+': editorial review pending');
 }
 if(ids.size!==30) errors.push('Expected 30 unique exercises');
 for(const group of expectedGroups) if(!groups.has(group)) errors.push('Missing group '+group);
 if(INTERMEDIATE_PLANS.length!==9) errors.push('Expected nine plans');
 const planIds=new Set();
 for(const plan of INTERMEDIATE_PLANS){
  if(planIds.has(plan.id)) errors.push('Repeated plan '+plan.id);
  planIds.add(plan.id);
  if(!expectedModes.includes(plan.mode)) errors.push('Unknown mode '+plan.id);
  if(!Array.isArray(plan.durationRangeMinutes)||plan.durationRangeMinutes.length!==2||plan.durationRangeMinutes[0]>=plan.durationRangeMinutes[1]) errors.push('Invalid duration range '+plan.id);
  const sections=plan.sections||[];
  if(sections.map(s=>s.name).join('|')!=='calentamiento|principal|vuelta-calma') errors.push('Incorrect phase order '+plan.id);
  const used=new Set();
  for(const section of sections){
   if(!section.exerciseIds?.length) errors.push('Empty section '+plan.id+'/'+section.name);
   for(const id of section.exerciseIds||[]){
    if(!ids.has(id)) errors.push('Unknown exercise '+id);
    if(used.has(id)) errors.push('Repeated exercise '+id+' in '+plan.id);
    used.add(id);
   }
  }
  if(!plan.sections?.some(s=>s.name==='principal'&&s.exerciseIds.some(id=>INTERMEDIATE_EXERCISES.some(e=>e.id===id&&e.group==='cardio')))) errors.push('Missing cardio '+plan.id);
 }
 for(const mode of expectedModes) if(INTERMEDIATE_PLANS.filter(p=>p.mode===mode).length!==3) errors.push('Expected 3 plans for '+mode);
 return {ready:errors.length===0,errors,exerciseCount:ids.size,planCount:planIds.size};
}

