// Keep these IDs stable: older profiles already store suave/intermedio/avanzado.
export const EXERCISE_LEVELS = Object.freeze(['suave','inicial','intermedio','avanzado','oposiciones']);
export const EXERCISE_MODES = Object.freeze(['empezar','mantener','mejorar']);
export const EXERCISE_POSITIONS = Object.freeze(['todas','sentado','de-pie','suelo']);
export function exercisePreferences(profile = {}) {
 return {
  exerciseLevel: EXERCISE_LEVELS.includes(profile?.exerciseLevel) ? profile.exerciseLevel : 'suave',
  exerciseMode: EXERCISE_MODES.includes(profile?.exerciseMode) ? profile.exerciseMode : 'empezar',
  exercisePosition: EXERCISE_POSITIONS.includes(profile?.exercisePosition) ? profile.exercisePosition : 'todas',
 };
}

// This is an explanation, never a prescription or an automatic level change.
export function progressionAdvice({effort,fatigue,discomfort} = {}) {
 if(discomfort === 'si') return {status:'stop',text:'Si hay dolor o mareo, detén el ejercicio. Si persiste o te preocupa, busca atención sanitaria. No aumentes la dificultad.'};
 if(effort === 'dificil' || fatigue === 'alta') return {status:'rest',text:'Hoy conviene descansar o reducir la exigencia. No aumentes repeticiones, tiempo ni resistencia.'};
 if(!['facil','adecuado'].includes(effort) || fatigue !== 'recuperada' || discomfort !== 'no') return {status:'incomplete',text:'Valora las tres preguntas antes de plantear un cambio. Puedes mantener tu práctica; DIETEAR no sube el nivel automáticamente.'};
 if(effort === 'adecuado') return {status:'maintain',text:'La dificultad ya te resulta adecuada. Mantén una práctica cómoda y revisa cómo te encuentras en otra sesión.'};
 return {status:'review',text:'Puedes valorar un pequeño cambio, de una sola variable cada vez, manteniendo el control del movimiento. Si necesitas una adaptación personal, revísala con un profesional. No se ha cambiado tu nivel ni tu pauta.'};
}
