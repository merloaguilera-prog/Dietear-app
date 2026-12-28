import {OPPOSITION_EVENT_LIBRARY} from './exercise-oppositions-events.mjs';

// Technique education only; never replace the exact official rules or a qualified coach.
const GUIDANCE={
 'carrera-resistencia':[['Calienta caminando y trotando suave entre cinco y diez minutos.','Mantén un ritmo sostenible sin salir demasiado rápido.','Termina caminando y registra tiempo, distancia y esfuerzo percibido.'],'Alterna tramos caminando y corriendo si aún no completas la distancia.'],
 'carrera-velocidad':[['Calienta progresivamente con movilidad y aceleraciones suaves.','Practica la salida y la aceleración en pista despejada.','Recupera completamente entre intentos y detente si pierdes técnica.'],'Empieza con aceleraciones submáximas de corta distancia.'],
 'circuito-agilidad':[['Memoriza el recorrido oficial de tu convocatoria.','Practica primero las frenadas, giros y pasos de obstáculos por separado.','Cronometra solo cuando ejecutes el recorrido correctamente y sin tocar elementos.'],'Camina el recorrido y aumenta la velocidad gradualmente.'],
 dominadas:[['Practica retracción escapular y remos con resistencia ligera.','Usa barra segura, agarre exigido y asistencia de pies o banda para progresar.','Evita impulsos y controla el descenso.'],'Empieza con remo de banda y suspensión con pies apoyados.'],
 'suspension-barra':[['Fortalece agarre y espalda con remo y apoyo parcial.','Practica la posición de suspensión exigida con supervisión.','Aumenta gradualmente el tiempo sin forzar hombros.'],'Usa apoyo de pies y agarres breves.'],
 flexiones:[['Sitúa manos sobre una superficie firme y alinea tronco.','Flexiona codos con recorrido controlado y sin dolor.','Extiende brazos sin perder alineación y registra repeticiones válidas.'],'Empieza con una pared o superficie alta, firme y que no pueda desplazarse.'],
 salto:[['Calienta tobillos, caderas y rodillas.','Practica primero la recepción estable y sin hundir rodillas hacia dentro.','Añade impulso progresivamente sobre superficie segura.'],'Entrena sentadillas y elevaciones de talones antes de saltar.'],
 natacion:[['Comprueba que hay socorrista y que dominas el medio acuático.','Practica respiración normal, flotación y técnica con instructor cuando proceda.','Cronometra distancias solo cuando puedas nadar con seguridad.'],'Prioriza clases de técnica; nunca entrenes apnea ni nades solo.'],
 'trepa-cuerda':[['Entrena agarre, remo y tracción con los pies apoyados.','Aprende la técnica de pies con instructor e instalación homologada.','Progresar en altura solo con supervisión y protección adecuada.'],'No trepes en altura durante la fase inicial.'],
 'carga-transporte':[['Aprende a levantar una carga ligera cerca del cuerpo.','Camina con pasos estables, visión despejada y respiración natural.','Aumenta peso o distancia de uno en uno, no simultáneamente.'],'Practica primero el recorrido sin peso.'],
 escaleras:[['Calienta caminando en llano y comprueba que la escalera y la barandilla sean firmes.','Sube escalones de forma controlada usando barandilla cuando corresponda.','Baja despacio y recupera la respiración antes de repetir.'],'Empieza con un escalón bajo y apoyo firme, sin necesidad de subir una escalera completa.'],
 'press-banca':[['Practica empuje en pared y banco inclinado sin cargas elevadas.','Aprende colocación de hombros, agarre y recorrido con entrenador.','Trabaja con carga manejable y aseguramiento; nunca al fallo sin ayuda.'],'Utiliza flexiones en pared o inclinadas.']
};
export const OPPOSITION_TECHNIQUE_GUIDES=Object.freeze(OPPOSITION_EVENT_LIBRARY.map(event=>({
 id:event.id,title:event.title,steps:GUIDANCE[event.id][0],beginnerAdaptation:GUIDANCE[event.id][1],
 equipment:event.equipment,safety:event.safety,sourceType:'general-training-guidance',
 officialTechniqueVerified:false,illustrationStatus:'pending',videoStatus:'pending',
 reminder:'Comprueba las normas, intentos y causas de nulo en las bases oficiales de tu convocatoria.'
})));
export function oppositionTechniqueGuide(eventId){
 const guide=OPPOSITION_TECHNIQUE_GUIDES.find(g=>g.id===eventId);
 if(!guide) throw new RangeError('Prueba desconocida');
 return guide;
}

