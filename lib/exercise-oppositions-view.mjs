import {OPPOSITION_CORPS,OPPOSITION_EXERCISES,OPPOSITION_PLANS} from './exercise-oppositions-catalogue.mjs';
import {OPPOSITION_EVENT_PROFILES} from './exercise-oppositions-events.mjs';
import {oppositionTechniqueGuide} from './exercise-oppositions-technique-guides.mjs';

const exactGuideIds={'sentadilla-controlada':'sentadilla','flexion-pared':'flexion-pared','puente-gluteos':'puente-gluteos'};
export const PHASE_NAMES={calentamiento:'Calentamiento',principal:'Bloque principal',vuelta_calma:'Vuelta a la calma','vuelta-calma':'Vuelta a la calma'};
export function oppositionPreparation(corps,mode){
 const body=OPPOSITION_CORPS.find(item=>item.id===corps);
 const plan=OPPOSITION_PLANS.find(item=>item.corps===corps&&item.mode===mode);
 if(!body||!plan)throw new RangeError('Selección de preparación desconocida');
 const profile=OPPOSITION_EVENT_PROFILES.find(item=>item.corps===corps);
 const steps=plan.sections.flatMap(section=>section.exerciseIds.map(id=>{
  const exercise=OPPOSITION_EXERCISES.find(item=>item.id===id);
  return {...exercise,phase:section.phase,sourceGuideId:exactGuideIds[id]??null};
 }));
 return {body,steps,events:profile.eventIds.map(oppositionTechniqueGuide),notice:profile.note};
}
export function oppositionStartAllowed(mode,status){return mode!=='mejorar'||!['stop','rest','incomplete'].includes(status);}

