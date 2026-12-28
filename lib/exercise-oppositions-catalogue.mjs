// Oposiciones: entrenamiento general, NO baremos oficiales. Cada convocatoria se verifica aparte.
export const OPPOSITION_CORPS = Object.freeze([
  {
    "id": "policia-nacional",
    "title": "Policía Nacional",
    "officialRequirementsStatus": "not-verified",
    "jurisdictionRequired": false
  },
  {
    "id": "policia-local",
    "title": "Policía Local",
    "officialRequirementsStatus": "not-verified",
    "jurisdictionRequired": true
  },
  {
    "id": "guardia-civil",
    "title": "Guardia Civil",
    "officialRequirementsStatus": "not-verified",
    "jurisdictionRequired": false
  },
  {
    "id": "bomberos",
    "title": "Bomberos",
    "officialRequirementsStatus": "not-verified",
    "jurisdictionRequired": true
  }
]);
export const OPPOSITION_EXERCISES = Object.freeze([
  {
    "id": "marcha-progresiva",
    "title": "Marcha y trote progresivos",
    "category": "resistencia",
    "instruction": "Alterna caminar y trotar a intensidad conversacional; termina caminando.",
    "adaptation": "Camina sin trotar si aún no controlas el impacto.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "carrera-continua",
    "title": "Carrera continua cómoda",
    "category": "resistencia",
    "instruction": "Corre a ritmo que permita hablar; mantén postura relajada y termina bajando el ritmo.",
    "adaptation": "Alterna caminar y trotar.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "intervalos-suaves",
    "title": "Intervalos de carrera controlados",
    "category": "resistencia",
    "instruction": "Alterna carrera algo más rápida y recuperación caminando; nunca esprintes sin preparación.",
    "adaptation": "Usa intervalos de marcha rápida.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "cambios-direccion",
    "title": "Cambios de dirección técnicos",
    "category": "agilidad",
    "instruction": "Marca un recorrido corto despejado; frena con pasos pequeños antes de girar.",
    "adaptation": "Camina el recorrido y amplía los giros.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "zigzag-conos",
    "title": "Zigzag entre conos",
    "category": "agilidad",
    "instruction": "Recorre conos separados sin cruzar los pies bruscamente; mira hacia la siguiente marca.",
    "adaptation": "Aumenta separación y baja velocidad.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "desplazamiento-lateral",
    "title": "Desplazamiento lateral",
    "category": "agilidad",
    "instruction": "Da pasos laterales cortos manteniendo tronco estable; cambia de lado con control.",
    "adaptation": "Hazlo caminando.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "sentadilla-controlada",
    "title": "Sentadilla controlada",
    "category": "fuerza",
    "instruction": "Flexiona caderas y rodillas dentro de tu rango cómodo; sube sin rebotes.",
    "adaptation": "Usa silla o apoyo estable.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "zancada-asistida",
    "title": "Zancada atrás asistida",
    "category": "fuerza",
    "instruction": "Da un paso corto atrás y vuelve, manteniendo el equilibrio y rodillas alineadas.",
    "adaptation": "Sujétate o haz sentarse y levantarse.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "flexion-pared",
    "title": "Flexiones en pared",
    "category": "fuerza",
    "instruction": "Con manos en pared y cuerpo alineado, flexiona codos y empuja de vuelta.",
    "adaptation": "Acerca los pies a la pared.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "flexion-inclinada",
    "title": "Flexión inclinada",
    "category": "fuerza",
    "instruction": "Apoya manos en superficie fija y resistente; flexiona codos sin hundir la zona lumbar.",
    "adaptation": "Utiliza una pared.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "remo-banda",
    "title": "Remo con banda ligera",
    "category": "fuerza",
    "instruction": "Comprueba el anclaje; lleva codos hacia atrás y vuelve lentamente.",
    "adaptation": "Practica el gesto sin resistencia.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "colgarse-asistido",
    "title": "Agarre asistido en barra",
    "category": "fuerza",
    "instruction": "Usa barra homologada y apoyo de pies; practica el agarre sin colgar todo el peso.",
    "adaptation": "Usa agarre con ambos pies apoyados y supervisión.",
    "corps": [
      "policia-nacional",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "plancha-elevada",
    "title": "Plancha inclinada",
    "category": "tronco",
    "instruction": "Apoya antebrazos en superficie estable y mantén tronco alineado unos segundos.",
    "adaptation": "Hazla contra una pared.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "puente-gluteos",
    "title": "Puente de glúteos",
    "category": "tronco",
    "instruction": "Tumbado con rodillas dobladas, eleva pelvis sin arquear espalda y baja con control.",
    "adaptation": "Reduce altura o sustituye por trabajo sentado.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "equilibrio-apoyo",
    "title": "Equilibrio con apoyo",
    "category": "coordinacion",
    "instruction": "Con manos cerca de un apoyo firme, desplaza suavemente el peso de lado a lado.",
    "adaptation": "Mantén ambas manos apoyadas.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "escalon-bajo",
    "title": "Escalón bajo con barandilla",
    "category": "fuerza",
    "instruction": "Sube y baja un escalón firme usando barandilla y pasos lentos.",
    "adaptation": "Marcha en llano.",
    "corps": [
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "escalera-tecnica",
    "title": "Subida de escaleras controlada",
    "category": "resistencia",
    "instruction": "Sube escalones sin correr, usando barandilla; baja despacio.",
    "adaptation": "Usa un escalón bajo.",
    "corps": [
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "transporte-ligero",
    "title": "Transporte de carga ligera",
    "category": "fuerza",
    "instruction": "Camina con objeto ligero sujeto cerca del cuerpo, sin inclinarte ni perder visibilidad.",
    "adaptation": "Camina sin carga.",
    "corps": [
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "movilidad-hombros",
    "title": "Movilidad de hombros",
    "category": "calentamiento",
    "instruction": "Realiza círculos pequeños de hombros y movimientos suaves de brazos.",
    "adaptation": "Hazlo sentado.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "movilidad-tobillos",
    "title": "Movilidad de tobillos",
    "category": "calentamiento",
    "instruction": "Eleva y baja talones suavemente con apoyo, sin rebotes.",
    "adaptation": "Hazlo sentado.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "marcha-calentar",
    "title": "Marcha de calentamiento",
    "category": "calentamiento",
    "instruction": "Camina suave aumentando gradualmente el ritmo.",
    "adaptation": "Marcha sentado.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "caminar-recuperar",
    "title": "Caminar para recuperar",
    "category": "vuelta-calma",
    "instruction": "Camina despacio hasta recuperar respiración cómoda.",
    "adaptation": "Descansa sentado si lo necesitas.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "estirar-gemelos",
    "title": "Movilidad suave de pantorrillas",
    "category": "vuelta-calma",
    "instruction": "Con apoyo, coloca un pie atrás y mantén talón apoyado sin forzar.",
    "adaptation": "Acorta la separación de pies.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  },
  {
    "id": "respiracion-normal",
    "title": "Respiración tranquila",
    "category": "vuelta-calma",
    "instruction": "Sentado, respira con naturalidad, sin retenciones ni hiperventilar.",
    "adaptation": "Descansa más si es necesario.",
    "corps": [
      "policia-nacional",
      "policia-local",
      "guardia-civil",
      "bomberos"
    ],
    "mediaStatus": "image-pending",
    "techniqueReview": "pending"
  }
]);
export const OPPOSITION_PLANS = Object.freeze([
  {
    "id": "policia-nacional-empezar",
    "corps": "policia-nacional",
    "mode": "empezar",
    "estimatedMinutes": 25,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-hombros",
          "movilidad-tobillos",
          "marcha-calentar"
        ]
      },
      {
        "phase": "principal",
        "minutes": 15,
        "exerciseIds": [
          "marcha-progresiva",
          "carrera-continua",
          "cambios-direccion",
          "zigzag-conos",
          "sentadilla-controlada",
          "zancada-asistida",
          "flexion-pared",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "caminar-recuperar",
          "estirar-gemelos",
          "respiracion-normal"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "policia-nacional-mantener",
    "corps": "policia-nacional",
    "mode": "mantener",
    "estimatedMinutes": 40,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-tobillos",
          "marcha-calentar",
          "movilidad-hombros"
        ]
      },
      {
        "phase": "principal",
        "minutes": 30,
        "exerciseIds": [
          "carrera-continua",
          "intervalos-suaves",
          "zigzag-conos",
          "desplazamiento-lateral",
          "zancada-asistida",
          "flexion-pared",
          "flexion-inclinada",
          "puente-gluteos"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "estirar-gemelos",
          "respiracion-normal",
          "caminar-recuperar"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "policia-nacional-mejorar",
    "corps": "policia-nacional",
    "mode": "mejorar",
    "estimatedMinutes": 55,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "marcha-calentar",
          "movilidad-hombros",
          "movilidad-tobillos"
        ]
      },
      {
        "phase": "principal",
        "minutes": 45,
        "exerciseIds": [
          "intervalos-suaves",
          "marcha-progresiva",
          "desplazamiento-lateral",
          "cambios-direccion",
          "flexion-pared",
          "flexion-inclinada",
          "remo-banda",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "respiracion-normal",
          "caminar-recuperar",
          "estirar-gemelos"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "policia-local-empezar",
    "corps": "policia-local",
    "mode": "empezar",
    "estimatedMinutes": 25,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-hombros",
          "movilidad-tobillos",
          "marcha-calentar"
        ]
      },
      {
        "phase": "principal",
        "minutes": 15,
        "exerciseIds": [
          "marcha-progresiva",
          "carrera-continua",
          "cambios-direccion",
          "zigzag-conos",
          "sentadilla-controlada",
          "zancada-asistida",
          "flexion-pared",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "caminar-recuperar",
          "estirar-gemelos",
          "respiracion-normal"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "policia-local-mantener",
    "corps": "policia-local",
    "mode": "mantener",
    "estimatedMinutes": 40,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-tobillos",
          "marcha-calentar",
          "movilidad-hombros"
        ]
      },
      {
        "phase": "principal",
        "minutes": 30,
        "exerciseIds": [
          "carrera-continua",
          "intervalos-suaves",
          "zigzag-conos",
          "desplazamiento-lateral",
          "zancada-asistida",
          "flexion-pared",
          "flexion-inclinada",
          "puente-gluteos"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "estirar-gemelos",
          "respiracion-normal",
          "caminar-recuperar"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "policia-local-mejorar",
    "corps": "policia-local",
    "mode": "mejorar",
    "estimatedMinutes": 55,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "marcha-calentar",
          "movilidad-hombros",
          "movilidad-tobillos"
        ]
      },
      {
        "phase": "principal",
        "minutes": 45,
        "exerciseIds": [
          "intervalos-suaves",
          "marcha-progresiva",
          "desplazamiento-lateral",
          "cambios-direccion",
          "flexion-pared",
          "flexion-inclinada",
          "remo-banda",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "respiracion-normal",
          "caminar-recuperar",
          "estirar-gemelos"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "guardia-civil-empezar",
    "corps": "guardia-civil",
    "mode": "empezar",
    "estimatedMinutes": 25,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-hombros",
          "movilidad-tobillos",
          "marcha-calentar"
        ]
      },
      {
        "phase": "principal",
        "minutes": 15,
        "exerciseIds": [
          "marcha-progresiva",
          "carrera-continua",
          "cambios-direccion",
          "zigzag-conos",
          "sentadilla-controlada",
          "zancada-asistida",
          "flexion-pared",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "caminar-recuperar",
          "estirar-gemelos",
          "respiracion-normal"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "guardia-civil-mantener",
    "corps": "guardia-civil",
    "mode": "mantener",
    "estimatedMinutes": 40,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-tobillos",
          "marcha-calentar",
          "movilidad-hombros"
        ]
      },
      {
        "phase": "principal",
        "minutes": 30,
        "exerciseIds": [
          "carrera-continua",
          "intervalos-suaves",
          "zigzag-conos",
          "desplazamiento-lateral",
          "zancada-asistida",
          "flexion-pared",
          "flexion-inclinada",
          "puente-gluteos"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "estirar-gemelos",
          "respiracion-normal",
          "caminar-recuperar"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "guardia-civil-mejorar",
    "corps": "guardia-civil",
    "mode": "mejorar",
    "estimatedMinutes": 55,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "marcha-calentar",
          "movilidad-hombros",
          "movilidad-tobillos"
        ]
      },
      {
        "phase": "principal",
        "minutes": 45,
        "exerciseIds": [
          "intervalos-suaves",
          "marcha-progresiva",
          "desplazamiento-lateral",
          "cambios-direccion",
          "flexion-pared",
          "flexion-inclinada",
          "remo-banda",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "respiracion-normal",
          "caminar-recuperar",
          "estirar-gemelos"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "bomberos-empezar",
    "corps": "bomberos",
    "mode": "empezar",
    "estimatedMinutes": 25,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-hombros",
          "movilidad-tobillos",
          "marcha-calentar"
        ]
      },
      {
        "phase": "principal",
        "minutes": 15,
        "exerciseIds": [
          "marcha-progresiva",
          "carrera-continua",
          "cambios-direccion",
          "zigzag-conos",
          "sentadilla-controlada",
          "zancada-asistida",
          "flexion-pared",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "caminar-recuperar",
          "estirar-gemelos",
          "respiracion-normal"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "bomberos-mantener",
    "corps": "bomberos",
    "mode": "mantener",
    "estimatedMinutes": 40,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "movilidad-tobillos",
          "marcha-calentar",
          "movilidad-hombros"
        ]
      },
      {
        "phase": "principal",
        "minutes": 30,
        "exerciseIds": [
          "carrera-continua",
          "intervalos-suaves",
          "zigzag-conos",
          "desplazamiento-lateral",
          "zancada-asistida",
          "flexion-pared",
          "flexion-inclinada",
          "puente-gluteos"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "estirar-gemelos",
          "respiracion-normal",
          "caminar-recuperar"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  },
  {
    "id": "bomberos-mejorar",
    "corps": "bomberos",
    "mode": "mejorar",
    "estimatedMinutes": 55,
    "sections": [
      {
        "phase": "calentamiento",
        "minutes": 5,
        "exerciseIds": [
          "marcha-calentar",
          "movilidad-hombros",
          "movilidad-tobillos"
        ]
      },
      {
        "phase": "principal",
        "minutes": 45,
        "exerciseIds": [
          "intervalos-suaves",
          "escalera-tecnica",
          "desplazamiento-lateral",
          "cambios-direccion",
          "flexion-pared",
          "flexion-inclinada",
          "remo-banda",
          "plancha-elevada"
        ]
      },
      {
        "phase": "vuelta-calma",
        "minutes": 5,
        "exerciseIds": [
          "respiracion-normal",
          "caminar-recuperar",
          "estirar-gemelos"
        ]
      }
    ],
    "notice": "Duración orientativa, no simulacro oficial ni prescripción individual."
  }
]);
export function validateOppositionPlans(){
 const ids=new Set(OPPOSITION_EXERCISES.map(x=>x.id));
 if(ids.size!==24||OPPOSITION_PLANS.length!==12) throw new Error('Unexpected opposition catalogue');
 for(const plan of OPPOSITION_PLANS){
  if(!OPPOSITION_CORPS.some(c=>c.id===plan.corps)) throw new Error('Unknown corps');
  if(plan.sections.map(s=>s.phase).join('|')!=='calentamiento|principal|vuelta-calma') throw new Error('Invalid phase order');
  if(plan.sections.reduce((n,s)=>n+s.minutes,0)!==plan.estimatedMinutes) throw new Error('Invalid session duration');
  const chosen=plan.sections.flatMap(s=>s.exerciseIds);
  if(new Set(chosen).size!==chosen.length) throw new Error('Repeated exercise in '+plan.id);
  if(chosen.some(id=>!ids.has(id)||!OPPOSITION_EXERCISES.find(e=>e.id===id).corps.includes(plan.corps))) throw new Error('Unsupported exercise in '+plan.id);
 }
 return true;
}

