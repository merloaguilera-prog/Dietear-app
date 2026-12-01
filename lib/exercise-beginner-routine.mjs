// Beginner educational routine. No session is logged until the user explicitly confirms activity.
import {EXERCISE_GUIDES} from './exercise-foundation.mjs';

export const BEGINNER_ROUTINE = Object.freeze({
 id:'rutina-inicial-general-v1',
 level:'inicial',
 title:'Mi primera rutina',
 description:'Secuencia orientativa de bajo impacto para empezar con calma. No sustituye una valoración profesional.',
 sections:Object.freeze([
  {id:'preparacion',label:'Preparación',items:[{guideId:'paseo-comodo',instruction:'Camina a ritmo cómodo para entrar en movimiento.'}]},
  {id:'principal',label:'Movimiento principal',items:[
   {guideId:'sentarse-levantarse',instruction:'Levántate y siéntate con control y apoyo cuando sea necesario.'},
   {guideId:'flexion-pared',instruction:'Haz empujes suaves en la pared.'},
   {guideId:'elevacion-talones',instruction:'Eleva los talones con apoyo estable.'}
  ]},
  {id:'vuelta-calma',label:'Vuelta a la calma',items:[{guideId:'apertura-pecho',instruction:'Abre suavemente el pecho, sentado, sin forzar.'}]}
 ]),
 defaultRepetitions:3,
 repetitionsOptions:Object.freeze([1,2,3,4,5]),
 defaultRestSeconds:60,
 restOptions:Object.freeze([30,45,60,90,120]),
 safety:'Para si aparece dolor, mareo, dificultad respiratoria inusual o malestar. Evita ejercicios de pie si no puedes realizarlos con seguridad.'
});
export function beginnerRoutineGuides(){
 const guides=new Map(EXERCISE_GUIDES.map(guide=>[guide.id,guide]));
 return BEGINNER_ROUTINE.sections.flatMap(section=>section.items.map(item=>{
  const guide=guides.get(item.guideId);
  if(!guide || !guide.levels.includes('inicial')) throw new Error('Beginner routine references an unavailable guide: '+item.guideId);
  return {section:section.label,instruction:item.instruction,guide};
 }));
}
export function beginnerRoutineSettings({repetitions=3,restSeconds=60}={}){
 if(!BEGINNER_ROUTINE.repetitionsOptions.includes(repetitions)) throw new RangeError('Invalid repetitions');
 if(!BEGINNER_ROUTINE.restOptions.includes(restSeconds)) throw new RangeError('Invalid rest');
 return {repetitions,restSeconds};
}
