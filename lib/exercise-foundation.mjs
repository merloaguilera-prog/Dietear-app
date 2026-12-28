// Educational technique library. Photographs illustrate categories, not each pose.
import {EXERCISE_LEVELS,EXERCISE_POSITIONS} from './exercise-preferences.mjs';
export {EXERCISE_LEVELS} from './exercise-preferences.mjs';
export const EXERCISE_SOURCES = Object.freeze({
 chairLegs:{name:'University Hospitals Sussex NHS · ejercicios en silla',url:'https://www.uhsussex.nhs.uk/resources/chair-exercises-with-seated-arm-exercises/'},
 sitting:{name:'NHS · ejercicio sentado',url:'https://www.nhs.uk/live-well/exercise/sitting-exercises/'},
 strength:{name:'NHS · fuerza',url:'https://www.nhs.uk/live-well/exercise/strength-exercises/'},
 balance:{name:'NHS · equilibrio',url:'https://www.nhs.uk/live-well/exercise/balance-exercises/'},
 walking:{name:'NHS · caminar',url:'https://www.nhs.uk/live-well/exercise/walking-for-health/'},
 bridge:{name:'Cambridge University Hospitals · estabilidad',url:'https://www.cuh.nhs.uk/patient-information/general-stability-exercises1/'},
 bands:{name:'NCHPAD · bandas y fuerza',url:'https://www.nchpad.org/resources/strengthening-exercises-with-weights-and-elastic-resistance-bands/'},
 yoga:{name:'Mayo Clinic · postura de la montaña',url:'https://www.mayoclinic.org/healthy-lifestyle/stress-management/multimedia/mountain-pose/vid-20453579'},
});
export const EXERCISE_GUIDES = Object.freeze([
 {id:'movilidad-sentada',title:'Movilidad suave sentada',category:'silla',levels:['suave','inicial'],positions:['sentado'],equipment:'Silla firme sin ruedas',goal:'Mover los hombros con comodidad.',practice:'Empieza con unos pocos movimientos lentos. Descansa cuando lo necesites.',
  steps:['Apoya los pies y busca una postura cómoda en una silla estable.','Mueve los hombros suavemente hacia atrás y vuelve a relajarlos.','Respira con normalidad; termina antes de forzar el movimiento.'],adaptations:['Haz un recorrido menor y conserva el apoyo de la espalda si lo necesitas.'],source:'sitting'},
 {id:'sentarse-levantarse',title:'Sentarse y levantarse',category:'silla',levels:['suave','inicial','intermedio'],positions:['de-pie'],equipment:'Silla firme que no resbale',goal:'Practicar el cambio entre sentarse y ponerse de pie.',practice:'Puedes probar hasta 5 repeticiones controladas, o menos. Descansa antes de repetir.',
  steps:['Sitúa la silla sobre suelo firme y apoya ambos pies.','Inclínate ligeramente y levántate despacio, usando apoyo si lo necesitas.','Vuelve a sentarte con control.'],adaptations:['Si no puedes levantarte con seguridad, elige una guía sentada y pide orientación sobre apoyos.'],source:'strength'},
 {id:'sentadilla',title:'Sentadilla con peso corporal',category:'fuerza',levels:['intermedio','avanzado','oposiciones'],positions:['de-pie'],equipment:'Silla o apoyo estable opcional',goal:'Practicar la flexión controlada de piernas.',practice:'Prueba una serie corta de hasta 5 repeticiones cómodas, sin buscar el máximo.',
  steps:['Separa los pies de forma cómoda y mantén un apoyo firme.','Flexiona caderas y rodillas solo hasta donde controles la postura.','Incorpórate despacio, sin rebotes.'],adaptations:['Reduce la profundidad o sujétate a un apoyo estable.'],source:'strength'},
 {id:'flexion-pared',title:'Flexiones en la pared',category:'fuerza',levels:['inicial','intermedio','avanzado','oposiciones'],positions:['de-pie'],equipment:'Pared firme y suelo que no resbale',goal:'Practicar un empuje con el tren superior.',practice:'Empieza con unas pocas repeticiones controladas y descansa entre series.',
  steps:['Coloca las manos en la pared a una altura cómoda del pecho.','Dobla los codos y acerca el cuerpo manteniéndolo alineado.','Empuja para volver con control.'],adaptations:['Acerca los pies a la pared para reducir el esfuerzo.'],source:'strength'},
 {id:'elevacion-talones',title:'Elevación de talones con apoyo',category:'fuerza',levels:['inicial','intermedio','avanzado'],positions:['de-pie'],equipment:'Apoyo estable',goal:'Mover tobillos y trabajar las pantorrillas.',practice:'Prueba hasta 5 repeticiones lentas; puedes parar antes y descansar.',
  steps:['Sujétate y apoya ambos pies en el suelo.','Eleva los talones sin perder estabilidad.','Baja lentamente.'],adaptations:['Si estar de pie no es seguro, elige movilidad de tobillos sentada.'],source:'strength'},
 {id:'puente-gluteos',title:'Puente de glúteos',category:'suelo',levels:['intermedio','avanzado','oposiciones'],positions:['suelo'],equipment:'Esterilla y una forma segura de bajar y levantarte',goal:'Practicar una elevación controlada de la pelvis.',practice:'Repite pocas veces, sin mantener la posición a la fuerza. Sigue tu pauta profesional si la tienes.',
  steps:['Túmbate boca arriba, con rodillas dobladas y pies apoyados.','Sube la pelvis hasta una altura cómoda, sin arquear la espalda.','Vuelve despacio a la esterilla.'],adaptations:['Reduce la altura. Si no puedes acceder al suelo con seguridad, elige una guía sentada.'],source:'bridge'},
 {id:'paseo-comodo',title:'Paseo a tu ritmo',category:'caminatas',levels:['inicial','intermedio','avanzado','oposiciones'],positions:['de-pie'],equipment:'Calzado cómodo y un recorrido seguro',goal:'Añadir movimiento caminando.',practice:'Elige un tramo corto que controles. Amplíalo gradualmente si te encuentras bien.',
  steps:['Elige un recorrido llano y sin obstáculos.','Camina a una velocidad cómoda y haz pausas cuando lo necesites.','Termina bajando el ritmo.'],adaptations:['Acorta el recorrido o utiliza tu ayuda habitual para caminar.'],source:'walking'},
 {id:'tobillos-sentada',title:'Movilidad de tobillos sentada',category:'silla',levels:['suave','inicial'],positions:['sentado'],equipment:'Silla estable',goal:'Mover los tobillos sin permanecer de pie.',practice:'Prueba unos pocos movimientos por pie; mantén un recorrido cómodo.',
  steps:['Siéntate con apoyo estable.','Estira una pierna sin bloquearla y acerca y aleja la punta del pie.','Apoya el pie y cambia de lado.'],adaptations:['Haz el movimiento con el talón apoyado si necesitas más estabilidad.'],source:'sitting'},
 {id:'rodillas-sentada',title:'Extensión suave de rodilla sentada',category:'silla',levels:['suave'],positions:['sentado'],equipment:'Silla estable sin ruedas',goal:'Doblar y estirar la rodilla con el cuerpo apoyado.',practice:'Haz unas pocas repeticiones por pierna y descansa con ambos pies apoyados.',
  steps:['Siéntate de forma estable con los pies apoyados.','Estira lentamente una rodilla hasta donde te resulte cómodo, sin bloquearla.','Baja el pie con control y vuelve a apoyarlo antes de cambiar de pierna.'],adaptations:['Desliza un poco el talón hacia delante y atrás manteniéndolo en el suelo.'],source:'chairLegs'},
 {id:'cadera-sentada',title:'Marcha suave en silla',category:'silla',levels:['suave'],positions:['sentado'],equipment:'Silla estable sin ruedas',goal:'Mover la cadera alternando las piernas con apoyo.',practice:'Levanta cada pie unas pocas veces, con una pausa si la necesitas.',
  steps:['Siéntate con los pies apoyados y sujétate a los lados de la silla si te da estabilidad.','Eleva ligeramente una rodilla sin inclinar el tronco hacia atrás.','Vuelve a apoyar el pie con control antes de repetir con la otra pierna.'],adaptations:['Reduce la altura y despega el pie del suelo solo un poco.'],source:'chairLegs'},
 {id:'paso-lateral',title:'Paso lateral con apoyo',category:'tai-chi',levels:['inicial','intermedio'],positions:['de-pie'],equipment:'Pared o apoyo continuo firme',goal:'Practicar desplazamientos laterales. Es una base de coordinación, no una secuencia completa de taichí.',practice:'Da pocos pasos cortos a cada lado. Descansa antes de continuar.',
  steps:['Colócate junto a un apoyo y deja libre el recorrido.','Da un paso corto de lado y acerca el otro pie, sin cruzarlo.','Vuelve despacio por el mismo camino.'],adaptations:['Reduce la longitud del paso y conserva el apoyo. Si no te resulta seguro, elige una guía sentada.'],source:'balance'},
 {id:'montana',title:'Postura de la montaña',category:'yoga',levels:['inicial','intermedio','avanzado'],positions:['de-pie'],equipment:'Suelo firme y apoyo cercano',goal:'Practicar una postura erguida y cómoda.',practice:'Mantén unos segundos mientras respiras con normalidad. Descansa después.',
  steps:['Coloca ambos pies en una separación cómoda.','Reparte el peso y deja los brazos relajados, sin bloquear las rodillas.','Respira con normalidad y sal de la postura con calma.'],adaptations:['Acércate a una pared o apoyo. Elige movilidad sentada si no puedes mantenerte de pie con seguridad.'],source:'yoga'},
 {id:'flexion-codos-banda',title:'Flexión de codos con banda',category:'bandas',levels:['inicial','intermedio','avanzado','oposiciones'],positions:['sentado','de-pie'],equipment:'Banda intacta de resistencia ligera y calzado firme',goal:'Practicar una flexión de brazos con resistencia.',practice:'Haz unas pocas repeticiones cómodas; deja descanso entre series.',
  steps:['Sentado o de pie, sujeta la banda bajo los pies, lejos de la cara; comprueba que no resbala.','Con los codos cerca del cuerpo, dobla los brazos sin balancearte.','Baja las manos despacio, sin soltar la banda de golpe.'],adaptations:['Usa menor tensión o practica el gesto sin banda. Si contiene látex y tienes alergia, elige otra alternativa.'],source:'bands'},
 {id:'apertura-pecho',title:'Apertura suave del pecho',category:'estiramientos',levels:['suave','inicial','intermedio','avanzado','oposiciones'],positions:['sentado'],equipment:'Silla estable',goal:'Movilizar suavemente la parte anterior del tronco.',practice:'Mantén una sensación suave durante unos segundos, sin dolor ni rebotes.',
  steps:['Siéntate con los pies apoyados y los hombros relajados.','Abre los brazos a una altura cómoda y lleva suavemente los hombros atrás.','Relaja los brazos y descansa.'],adaptations:['Deja los brazos más bajos o abre menos si notas tensión.'],source:'sitting'},
].map(guide=>Object.freeze({...guide,mediaStatus:'category-photo-only',reviewedAt:'2026-11-30'})));
export function guidesForLevel(level,position='todas') {
 if (!EXERCISE_LEVELS.includes(level)) throw new RangeError('unknown exercise level');
 if (!EXERCISE_POSITIONS.includes(position)) throw new RangeError('unknown exercise position');
 return EXERCISE_GUIDES.filter(guide=>guide.levels.includes(level) && (position==='todas'||guide.positions.includes(position)));
}
// Only combine distinct recorded sessions; the same event may arrive from multiple devices.
export function summarizeActivity(sessions) {
 if (!Array.isArray(sessions)) throw new TypeError("sessions must be an array");
 const seen=new Set();
 let minutes=0,activeKcal=0,knownKcal=0;
 for (const session of sessions) {
  if (!session || typeof session.id!=="string" || !session.id.trim()) throw new TypeError("session id required");
  if (seen.has(session.id)) continue;
  const duration=session.durationMinutes;
  if (typeof duration!=="number" || !Number.isFinite(duration) || duration<0) throw new RangeError("invalid duration");
  const kcal=session.activeKcal;
  if (kcal!=null && (typeof kcal!=="number" || !Number.isFinite(kcal) || kcal<0)) throw new RangeError("invalid active calories");
  seen.add(session.id); minutes+=duration;
  if (kcal!=null) {activeKcal+=kcal;knownKcal++;}
 }
 return {sessions:seen.size,durationMinutes:minutes,activeKcal:knownKcal===seen.size && seen.size>0?Math.round(activeKcal*100)/100:null,activeKcalCoverage:{known:knownKcal,total:seen.size}};
}
