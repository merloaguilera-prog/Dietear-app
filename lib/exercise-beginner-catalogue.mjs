// Editorial exercise catalogue: proposals require technique/clinical review before public release.
// A sourceGuideId links to an existing detailed guide; null means detailed guidance is not yet reviewed.
export const BEGINNER_EXERCISES = Object.freeze([
  {
    "id": "marcha-sitio",
    "title": "Marcha suave en el sitio",
    "group": "movilidad",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "De pie junto a una encimera firme, separa los pies al ancho de las caderas.",
          "Eleva alternadamente cada pie unos centímetros, con pasos cortos y respiración natural.",
          "Baja el ritmo y detente sujetándote al apoyo si notas inestabilidad."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "circulos-hombros",
    "title": "Círculos de hombros",
    "group": "movilidad",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate con la espalda cómoda y ambos pies apoyados.",
          "Lleva lentamente los hombros hacia arriba, atrás, abajo y adelante en círculos pequeños.",
          "Invierte el sentido sin forzar el cuello ni provocar dolor."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "movilidad-tobillos",
    "title": "Movilidad de tobillos",
    "group": "movilidad",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate en una silla estable con la espalda apoyada.",
          "Eleva ligeramente un pie y mueve el tobillo arriba y abajo sin mover bruscamente la rodilla.",
          "Apoya el pie y repite con el otro; usa recorridos pequeños."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "giro-tronco-suave",
    "title": "Giro suave de tronco",
    "group": "movilidad",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate erguido con ambos pies en el suelo y manos sobre muslos.",
          "Gira suavemente el pecho unos grados hacia un lado sin tirar del cuello ni de la espalda.",
          "Vuelve al centro y repite al otro lado sin forzar."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "sentarse-levantarse",
    "title": "Sentarse y levantarse",
    "group": "piernas",
    "position": "de-pie",
    "sourceGuideId": "sentarse-levantarse",
    "steps": [
      "Busca una silla o apoyo estable y deja el suelo despejado.",
      "Realiza el movimiento con recorrido corto y controlado.",
      "Vuelve despacio y descansa."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "elevacion-talones",
    "title": "Elevación de talones",
    "group": "piernas",
    "position": "de-pie",
    "sourceGuideId": "elevacion-talones",
    "steps": [
      "Busca una silla o apoyo estable y deja el suelo despejado.",
      "Realiza el movimiento con recorrido corto y controlado.",
      "Vuelve despacio y descansa."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "paso-escalon-bajo",
    "title": "Subir un escalón bajo",
    "group": "piernas",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "Sitúate ante un escalón bajo y estable con barandilla firme; evita superficies resbaladizas.",
          "Sube un pie y luego el otro manteniendo el apoyo y mirando al frente.",
          "Baja despacio un pie cada vez; si pierdes equilibrio, sustituye por marcha en el sitio."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "extension-rodilla-sentada",
    "title": "Extensión de rodilla sentada",
    "group": "piernas",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate al fondo de una silla firme con los pies apoyados.",
          "Extiende lentamente una rodilla hasta donde resulte cómodo, sin bloquearla.",
          "Baja el pie con control y alterna la pierna."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "flexion-pared",
    "title": "Flexiones en pared",
    "group": "superior",
    "position": "de-pie",
    "sourceGuideId": "flexion-pared",
    "steps": [
      "Relaja los hombros y mantén una postura cómoda.",
      "Mueve los brazos con control y sin forzar articulaciones.",
      "Regresa lentamente y descansa."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "remo-sin-carga",
    "title": "Remo sin carga",
    "group": "superior",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "De pie o sentado, mantén el tronco erguido y los codos flexionados delante del cuerpo.",
          "Lleva suavemente ambos codos hacia atrás acercando los omóplatos, sin elevar los hombros.",
          "Regresa lentamente a la posición inicial sin arquear la espalda."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "flexion-codos-banda",
    "title": "Flexión de codos con banda",
    "group": "superior",
    "position": "sentado",
    "sourceGuideId": "flexion-codos-banda",
    "steps": [
      "Relaja los hombros y mantén una postura cómoda.",
      "Mueve los brazos con control y sin forzar articulaciones.",
      "Regresa lentamente y descansa."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "apertura-pecho",
    "title": "Apertura suave del pecho",
    "group": "superior",
    "position": "sentado",
    "sourceGuideId": "apertura-pecho",
    "steps": [
      "Relaja los hombros y mantén una postura cómoda.",
      "Mueve los brazos con control y sin forzar articulaciones.",
      "Regresa lentamente y descansa."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "paso-lateral",
    "title": "Paso lateral con apoyo",
    "group": "equilibrio",
    "position": "de-pie",
    "sourceGuideId": "paso-lateral",
    "steps": [
      "Colócate junto a una superficie firme que puedas sujetar.",
      "Haz el movimiento despacio sin soltar el apoyo.",
      "Detente si pierdes estabilidad y descansa."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "traslado-peso",
    "title": "Traslado de peso con apoyo",
    "group": "equilibrio",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "De pie junto a una encimera firme, sujétate con ambas manos.",
          "Traslada suavemente el peso de una pierna a la otra sin despegar los pies.",
          "Vuelve al centro y descansa si aparece inseguridad."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "talon-punta-apoyo",
    "title": "Talón-punta con apoyo",
    "group": "equilibrio",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "Sujétate a una superficie estable con los pies paralelos.",
          "Eleva los talones despacio y vuelve a apoyar; después eleva suavemente las puntas.",
          "Mantén las rodillas relajadas y evita balancearte."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "coordinacion-brazos-piernas",
    "title": "Coordinación alterna sentado",
    "group": "equilibrio",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate en silla estable con ambos pies en el suelo.",
          "Levanta un pie unos centímetros mientras elevas suavemente el brazo contrario.",
          "Baja ambos, alterna lados y reduce la amplitud si pierdes coordinación."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "paseo-comodo",
    "title": "Paseo a ritmo cómodo",
    "group": "resistencia",
    "position": "de-pie",
    "sourceGuideId": "paseo-comodo",
    "steps": [
      "Empieza a ritmo cómodo y sin contener la respiración.",
      "Mantén solo el tiempo que puedas hablar con normalidad.",
      "Reduce el ritmo gradualmente y descansa."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  },
  {
    "id": "marcha-sentada",
    "title": "Marcha sentada",
    "group": "resistencia",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate erguido en una silla firme, con pies en el suelo.",
          "Eleva alternadamente las rodillas unos centímetros, como si caminaras sentado.",
          "Mantén un ritmo que permita hablar y baja la velocidad para terminar."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "respiracion-tranquila",
    "title": "Respiración tranquila",
    "group": "resistencia",
    "position": "sentado",
    "sourceGuideId": null,
    "steps": [
          "Siéntate cómodamente, con hombros relajados.",
          "Inspira suavemente por la nariz sin forzar la profundidad y espira con naturalidad.",
          "Repite unas pocas respiraciones cómodas; evita aguantar el aire o hiperventilar."
    ],
    "adaptation": "Reducir amplitud y descansar más.",
    "equipment": "Silla estable sin ruedas"
  },
  {
    "id": "estiramiento-pantorrilla",
    "title": "Estiramiento suave de pantorrilla",
    "group": "resistencia",
    "position": "de-pie",
    "sourceGuideId": null,
    "steps": [
          "De pie frente a una pared firme, apoya las manos y lleva un pie atrás.",
          "Mantén el talón trasero apoyado y flexiona suavemente la rodilla delantera hasta notar tensión leve en la pantorrilla.",
          "Mantén sin rebotes unos segundos y cambia de pierna; detente si duele."
    ],
    "adaptation": "Reducir el recorrido y mantener apoyo; si no es seguro, elegir alternativa sentada.",
    "equipment": "Apoyo estable cuando sea necesario"
  }
]);
export const BEGINNER_PLANS = Object.freeze([
  {
    "id": "inicial-empezar-1",
    "mode": "empezar",
    "exerciseIds": [
      "marcha-sitio",
      "sentarse-levantarse",
      "flexion-pared",
      "paso-lateral",
      "paseo-comodo"
    ],
    "durationRangeMinutes": [
      10,
      15
    ]
  },
  {
    "id": "inicial-empezar-2",
    "mode": "empezar",
    "exerciseIds": [
      "circulos-hombros",
      "elevacion-talones",
      "remo-sin-carga",
      "traslado-peso",
      "marcha-sentada"
    ],
    "durationRangeMinutes": [
      10,
      15
    ]
  },
  {
    "id": "inicial-empezar-3",
    "mode": "empezar",
    "exerciseIds": [
      "movilidad-tobillos",
      "paso-escalon-bajo",
      "flexion-codos-banda",
      "talon-punta-apoyo",
      "respiracion-tranquila"
    ],
    "durationRangeMinutes": [
      10,
      15
    ]
  },
  {
    "id": "inicial-mantener-1",
    "mode": "mantener",
    "exerciseIds": [
      "marcha-sitio",
      "sentarse-levantarse",
      "flexion-pared",
      "paso-lateral",
      "paseo-comodo"
    ],
    "durationRangeMinutes": [
      20,
      25
    ]
  },
  {
    "id": "inicial-mantener-2",
    "mode": "mantener",
    "exerciseIds": [
      "circulos-hombros",
      "elevacion-talones",
      "remo-sin-carga",
      "traslado-peso",
      "marcha-sentada"
    ],
    "durationRangeMinutes": [
      20,
      25
    ]
  },
  {
    "id": "inicial-mantener-3",
    "mode": "mantener",
    "exerciseIds": [
      "movilidad-tobillos",
      "paso-escalon-bajo",
      "flexion-codos-banda",
      "talon-punta-apoyo",
      "respiracion-tranquila"
    ],
    "durationRangeMinutes": [
      20,
      25
    ]
  },
  {
    "id": "inicial-mejorar-1",
    "mode": "mejorar",
    "exerciseIds": [
      "marcha-sitio",
      "sentarse-levantarse",
      "flexion-pared",
      "paso-lateral",
      "paseo-comodo"
    ],
    "durationRangeMinutes": [
      25,
      35
    ]
  },
  {
    "id": "inicial-mejorar-2",
    "mode": "mejorar",
    "exerciseIds": [
      "circulos-hombros",
      "elevacion-talones",
      "remo-sin-carga",
      "traslado-peso",
      "marcha-sentada"
    ],
    "durationRangeMinutes": [
      25,
      35
    ]
  },
  {
    "id": "inicial-mejorar-3",
    "mode": "mejorar",
    "exerciseIds": [
      "movilidad-tobillos",
      "paso-escalon-bajo",
      "flexion-codos-banda",
      "talon-punta-apoyo",
      "respiracion-tranquila"
    ],
    "durationRangeMinutes": [
      25,
      35
    ]
  }
]);
export function validateBeginnerCatalogue(){
 const ids=new Set(BEGINNER_EXERCISES.map(x=>x.id));
 if(ids.size!==20) throw new Error('Expected 20 distinct beginner exercises');
 if(BEGINNER_PLANS.length!==9) throw new Error('Expected nine beginner plans');
 for(const plan of BEGINNER_PLANS){
  if(plan.exerciseIds.some(id=>!ids.has(id))) throw new Error('Unknown exercise in '+plan.id);
  if(new Set(plan.exerciseIds).size!==plan.exerciseIds.length) throw new Error('Repeated exercise in '+plan.id);
 }
 return true;
}
