import {calculateOppositionSchedule} from './exercise-oppositions-schedule.mjs';

// Pure state machine. Elapsed time is supplied by the UI, never guessed or auto-logged.
export function createOppositionSession(planId){
 const plan=calculateOppositionSchedule(planId);
 const tasks=plan.sections.flatMap(section=>section.exercises.flatMap(exercise=>{
  const out=[];
  for(let set=1;set<=exercise.dose.sets;set++){
   out.push({type:'work',phase:section.phase,exerciseId:exercise.id,title:exercise.title,set,seconds:exercise.workSecondsPerSet});
   if(set<exercise.dose.sets) out.push({type:'rest',phase:section.phase,exerciseId:exercise.id,title:'Descanso',set,seconds:exercise.dose.restSeconds});
  }
  return out;
 }));
 return {planId,status:'ready',taskIndex:0,tasks,elapsedSeconds:0,completedTasks:0,finishedAt:null};
}
export function advanceOppositionSession(session,action){
 if(!session||!Array.isArray(session.tasks)) throw new TypeError('Invalid session');
 switch(action.type){
  case 'start':
   return session.status==='ready'?{...session,status:'running'}:session;
  case 'pause':
   return session.status==='running'?{...session,status:'paused'}:session;
  case 'resume':
   return session.status==='paused'?{...session,status:'running'}:session;
  case 'tick':{
   if(session.status!=='running') return session;
   const seconds=action.seconds;
   if(!Number.isInteger(seconds)||seconds<0||seconds>3600) throw new RangeError('Invalid tick');
   return {...session,elapsedSeconds:session.elapsedSeconds+seconds};
  }
  case 'complete-task':{
   if(session.status!=='running') return session;
   const next=session.taskIndex+1;
   if(next>=session.tasks.length) return {...session,taskIndex:next,completedTasks:next,status:'completed',finishedAt:action.finishedAt??null};
   return {...session,taskIndex:next,completedTasks:next};
  }
  case 'stop':
   return ['completed','stopped'].includes(session.status)?session:{...session,status:'stopped'};
  default: throw new RangeError('Unknown session action');
 }
}
export function oppositionSessionSummary(session){
 const workDone=session.tasks.slice(0,session.completedTasks).filter(t=>t.type==='work');
 return {planId:session.planId,status:session.status,elapsedSeconds:session.elapsedSeconds,
  completedWorkSets:workDone.length,totalWorkSets:session.tasks.filter(t=>t.type==='work').length,
  completedExerciseIds:[...new Set(workDone.map(t=>t.exerciseId))],
  fullyCompleted:session.status==='completed'};
}

