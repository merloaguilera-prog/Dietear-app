import {OPPOSITION_EVENT_PROFILES,OPPOSITION_EVENT_LIBRARY} from './exercise-oppositions-events.mjs';

// A non-clinical, adaptable training template. It is not a guaranteed pass programme.
export const OPPOSITION_WEEKLY_BLOCKS=Object.freeze([
 {week:1,phase:'adaptación',effort:'suave',sessions:3},
 {week:2,phase:'adaptación',effort:'suave-moderado',sessions:3},
 {week:3,phase:'base',effort:'moderado',sessions:4},
 {week:4,phase:'descarga',effort:'suave',sessions:3},
 {week:5,phase:'desarrollo',effort:'moderado',sessions:4},
 {week:6,phase:'desarrollo',effort:'moderado',sessions:4},
 {week:7,phase:'específica',effort:'moderado',sessions:4},
 {week:8,phase:'evaluación',effort:'suave',sessions:3}
]);
const DAYS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const TEMPLATES=[
 {day:'lunes',focus:'resistencia aeróbica y movilidad',minutes:30,details:'5 min de marcha suave, 15-20 min de marcha/carrera conversacional y 5 min de vuelta a la calma'},
 {day:'miércoles',focus:'fuerza general y técnica',minutes:35,details:'8 min de movilidad, 20 min de sentadillas, empujes y tracciones adaptadas; 7 min de recuperación'},
 {day:'viernes',focus:'agilidad, coordinación y core',minutes:30,details:'8 min de calentamiento, 15 min de cambios de dirección controlados y planchas adaptadas, 7 min de recuperación'},
 {day:'sábado',focus:'técnica específica opcional',minutes:30,details:'Técnica de la prueba elegida a baja intensidad; piscina o cuerda únicamente en instalación y con supervisión'}
];
export function oppositionEightWeekProgramme(corps,{startingLevel='empezar',weeklyDays=3}={}){
 const profile=OPPOSITION_EVENT_PROFILES.find(p=>p.corps===corps);
 if(!profile) throw new RangeError('Cuerpo desconocido');
 if(!['empezar','mantener','mejorar'].includes(startingLevel)) throw new RangeError('Nivel desconocido');
 if(!Number.isInteger(weeklyDays)||weeklyDays<2||weeklyDays>4) throw new RangeError('Frecuencia fuera de rango');
 return OPPOSITION_WEEKLY_BLOCKS.map(block=>{
  const sessions=Math.min(weeklyDays,block.sessions);
  return {week:block.week,phase:block.phase,effort:block.effort,
   sessions:TEMPLATES.slice(0,sessions).map(s=>({...s,
    minutes:startingLevel==='empezar'?s.minutes:startingLevel==='mantener'?s.minutes+5:s.minutes+10,
    estimated:true})),
   restDays:DAYS.filter(day=>!TEMPLATES.slice(0,sessions).some(s=>s.day===day)),
   eventsToPrepare:profile.eventIds.map(id=>OPPOSITION_EVENT_LIBRARY.find(e=>e.id===id)?.title).filter(Boolean),
   safety:'Deja recuperación entre días exigentes. Si hay dolor, lesión o enfermedad, adapta con un profesional sanitario o del ejercicio.',
   verifiedOfficialProgramme:false};
 });
}

