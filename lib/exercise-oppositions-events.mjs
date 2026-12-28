// Training taxonomy, not an assertion that each event appears in every official call.
// Local police and firefighters vary substantially by local authority and call.
export const OPPOSITION_EVENT_LIBRARY=Object.freeze([
 {id:'carrera-resistencia',title:'Carrera de resistencia',domains:['resistencia','cardio'],skills:['ritmo aeróbico','gestión del esfuerzo'],training:['carrera-continua','intervalos-suaves','marcha-progresiva'],equipment:['calzado deportivo','circuito medido'],safety:'Progresar volumen e intensidad por separado; evitar esfuerzos máximos sin preparación.'},
 {id:'carrera-velocidad',title:'Carrera de velocidad',domains:['velocidad','potencia'],skills:['aceleración','técnica de carrera'],training:['marcha-progresiva','intervalos-suaves'],equipment:['pista despejada'],safety:'Los esprints máximos requieren progresión y calentamiento específico.'},
 {id:'circuito-agilidad',title:'Circuito de agilidad',domains:['agilidad','coordinación'],skills:['frenada','cambios de dirección'],training:['cambios-direccion','zigzag-conos','desplazamiento-lateral'],equipment:['conos','suelo antideslizante'],safety:'Practicar primero a velocidad baja; evitar superficies resbaladizas.'},
 {id:'dominadas',title:'Dominadas o trabajo de tracción',domains:['fuerza','tren superior'],skills:['agarre','tracción'],training:['remo-banda','colgarse-asistido'],equipment:['barra segura','banda'],safety:'No realizar suspensiones sin agarre y soporte adecuados.'},
 {id:'suspension-barra',title:'Suspensión en barra',domains:['fuerza','agarre'],skills:['resistencia de agarre'],training:['colgarse-asistido','remo-banda'],equipment:['barra segura'],safety:'Usar apoyo progresivo; evitar dolor de hombro.'},
 {id:'flexiones',title:'Flexiones de brazos',domains:['fuerza','tren superior'],skills:['empuje','control del tronco'],training:['flexion-pared','flexion-inclinada','plancha-elevada'],equipment:['superficie firme'],safety:'Mantener alineación sin dolor de muñecas u hombros.'},
 {id:'salto',title:'Salto horizontal o vertical',domains:['potencia','tren inferior'],skills:['impulso','aterrizaje'],training:['sentadilla-controlada','zancada-asistida','puente-gluteos'],equipment:['suelo seguro'],safety:'La pliometría se añade solo tras dominar fuerza y aterrizaje.'},
 {id:'natacion',title:'Natación',domains:['cardio','técnica acuática'],skills:['respiración acuática','propulsión'],training:[],equipment:['piscina supervisada'],safety:'No entrenar apnea ni nadar solo; requiere instructor si falta técnica.'},
 {id:'trepa-cuerda',title:'Trepa de cuerda',domains:['fuerza','coordinación'],skills:['agarre','tracción','técnica de pies'],training:['remo-banda','colgarse-asistido'],equipment:['instalación homologada','colchonetas','supervisión'],safety:'No practicar trepa en altura sin instalación y supervisión.'},
 {id:'carga-transporte',title:'Transporte de cargas',domains:['fuerza','resistencia'],skills:['carga segura','marcha con peso'],training:['transporte-ligero','sentadilla-controlada'],equipment:['carga ajustable'],safety:'Comenzar con cargas ligeras; no improvisar pesos ni arrastres.'},
 {id:'escaleras',title:'Ascenso de escaleras',domains:['cardio','fuerza'],skills:['ascenso sostenido','coordinación'],training:['escalera-tecnica','escalon-bajo'],equipment:['escalera con barandilla'],safety:'Evitar correr en escaleras durante iniciación.'},
 {id:'press-banca',title:'Press de banca o empuje con carga',domains:['fuerza','tren superior'],skills:['empuje horizontal','estabilidad'],training:['flexion-inclinada','flexion-pared'],equipment:['banco','carga apropiada','supervisión'],safety:'Nunca levantar al máximo sin aseguramiento y técnica supervisada.'}
]);
export const OPPOSITION_EVENT_PROFILES=Object.freeze([
 {corps:'policia-nacional',eventIds:['circuito-agilidad','dominadas','suspension-barra','carrera-resistencia'],status:'verify-current-official-call',note:'La prueba y las alternativas dependen de la convocatoria y sus bases.'},
 {corps:'policia-local',eventIds:['carrera-resistencia','carrera-velocidad','circuito-agilidad','salto','natacion','flexiones'],status:'varies-by-municipality',note:'No asignar baremos sin municipio, escala y convocatoria.'},
 {corps:'guardia-civil',eventIds:['carrera-resistencia','circuito-agilidad','flexiones','natacion'],status:'verify-current-official-call',note:'Confirmar ejercicios, mínimos y requisitos en la convocatoria vigente.'},
 {corps:'bomberos',eventIds:['carrera-resistencia','carrera-velocidad','salto','natacion','trepa-cuerda','carga-transporte','escaleras','press-banca'],status:'varies-by-authority',note:'Los ejercicios pueden variar mucho por organismo convocante.'}
]);
export function validateOppositionEventProfiles(){
 const ids=new Set(OPPOSITION_EVENT_LIBRARY.map(e=>e.id));
 if(ids.size!==OPPOSITION_EVENT_LIBRARY.length) throw new Error('Duplicate events');
 for(const profile of OPPOSITION_EVENT_PROFILES){
  if(profile.eventIds.some(id=>!ids.has(id))) throw new Error('Unknown event for '+profile.corps);
  if(!profile.status||!profile.note) throw new Error('Missing verification warning');
 }
 return true;
}

