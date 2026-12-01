import {EXERCISE_GUIDES} from './exercise-foundation.mjs';

export const MOBILITY_REPETITIONS = Object.freeze([1,2,3,4,5]);
export const MOBILITY_RESTS = Object.freeze([30,45,60,90,120]);
export const MOBILITY_DAYS = Object.freeze(['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']);

export function mobilityPlan(value) {
 const input=value && typeof value==='object' && !Array.isArray(value)?value:{};
 return {
  repetitions:MOBILITY_REPETITIONS.includes(input.repetitions)?input.repetitions:2,
  restSeconds:MOBILITY_RESTS.includes(input.restSeconds)?input.restSeconds:60,
  days:Array.isArray(input.days)?[...new Set(input.days.filter(day=>Number.isInteger(day)&&day>=0&&day<7))].sort((a,b)=>a-b):[],
 };
}

// Original educational sequence, not a rehabilitation prescription. The existing
// seated guides retain their primary references; no standing/floor substitutions.
export const MOBILITY_ROUTINES = Object.freeze({
 completa: 'Cuerpo completo en silla',
 superior: 'Hombros y pecho',
 tobillos: 'Solo tobillos',
});

export function seatedRoutine(value,routine='completa') {
 const plan=mobilityPlan(value);
 const movements=[['movilidad-sentada',`${plan.repetitions} ${plan.repetitions===1?'movimiento lento':'movimientos lentos'}`],['tobillos-sentada',`${plan.repetitions} ${plan.repetitions===1?'movimiento':'movimientos'} con cada pie`],['apertura-pecho',`${plan.repetitions} ${plan.repetitions===1?'apertura':'aperturas'} de hasta 5 segundos, relajando entre ${plan.repetitions===1?'movimientos':'ellas'}`]];
 const selected=routine==='superior'?movements.filter(([id])=>id!=='tobillos-sentada'):routine==='tobillos'?movements.filter(([id])=>id==='tobillos-sentada'):movements;
 return [
  {id:'preparacion',title:'Prepara tu silla',kind:'preparation',amount:'Sin prisa',steps:['Elige una silla firme, sin ruedas y que no resbale. Apoya los pies y busca una posición cómoda.','Deja espacio para mover los brazos y ten agua cerca. Conserva los apoyos que necesites.','Elige solo los movimientos que puedas hacer con comodidad. Puedes parar en cualquier momento.']},
  ...selected.map(([id,amount])=>{const guide=EXERCISE_GUIDES.find(item=>item.id===id);return {...guide,kind:'movement',amount};}),
  {id:'vuelta-calma',title:'Termina con calma',kind:'recovery',amount:'A tu ritmo',steps:['Deja los pies apoyados y relaja los brazos y los hombros.','Respira con normalidad y permanece sentado el tiempo que necesites.','Antes de levantarte, comprueba que te encuentras bien y usa tu apoyo habitual.']},
 ];
}

export function emptySeatedSession() {return {status:'idle',step:0,phase:'movement',restMs:0,lastAt:null};}

function accountRest(state,now) {
 if(state.status!=='running'||state.phase!=='rest'||!Number.isFinite(now))return state;
 const elapsed=Math.max(0,now-state.lastAt);
 return {...state,restMs:Math.max(0,state.restMs-elapsed),lastAt:Math.max(state.lastAt,now)};
}

// Rest reaching zero never advances a movement. Hidden pages pause; continuing,
// finishing and saving are separate, explicit actions.
export function seatedSessionReducer(state,action) {
 const current=accountRest(state,action.now);
 switch(action.type){
  case 'start':return state.status==='idle'?{...emptySeatedSession(),status:'running',lastAt:action.now}:state;
  case 'tick':return current;
  case 'pause':return current.status==='running'?{...current,status:'paused'}:current;
  case 'resume':return current.status==='paused'?{...current,status:'running',lastAt:action.now}:current;
  case 'extend':return ['running','paused'].includes(current.status)&&current.phase==='rest'?{...current,restMs:current.restMs+30000}:current;
  case 'next':
   if(current.status!=='running')return current;
   if(current.phase==='rest')return {...current,step:current.step+1,phase:'movement',restMs:0,lastAt:action.now};
   if(current.step>=seatedRoutine(action.plan,action.routine).length-1)return {...current,status:'finished',lastAt:null};
   if(current.step===0)return {...current,step:1,lastAt:action.now};
   return {...current,phase:'rest',restMs:mobilityPlan(action.plan).restSeconds*1000,lastAt:action.now};
  case 'finish':return ['running','paused'].includes(current.status)?{...current,status:'finished',lastAt:null}:current;
  case 'reset':return emptySeatedSession();
  default:return state;
 }
}

export function mobilityMinutes(value) {
 if(typeof value!=='string'||!/^\d+(?:[.,]\d{1,2})?$/.test(value.trim()))return null;
 const minutes=Number(value.trim().replace(',','.'));
 return Number.isFinite(minutes)&&minutes>=0.5&&minutes<=60?minutes:null;
}
