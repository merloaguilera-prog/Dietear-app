// Editorial catalogue pending review and integration with the exercise screen.
export const ADVANCED_EXERCISES = Object.freeze([
  [
    "marcha-progresiva",
    "Marcha progresiva",
    "calentamiento",
    "Aumenta el ritmo gradualmente sin cambiar de golpe la longitud del paso.",
    "Mantén un ritmo cómodo."
  ],
  [
    "bisagra-tecnica",
    "Bisagra de cadera",
    "calentamiento",
    "Lleva la cadera hacia atrás con rodillas suaves y vuelve erguido.",
    "Acorta el recorrido."
  ],
  [
    "movilidad-escapular",
    "Movilidad escapular",
    "calentamiento",
    "Mueve los hombros hacia atrás y abajo con los brazos relajados.",
    "Haz el gesto sentado."
  ],
  [
    "ensayo-escalon",
    "Ensayo de subida al escalón",
    "calentamiento",
    "Ensaya la subida despacio en un escalón firme con apoyo disponible.",
    "Cambia a marcha llana."
  ],
  [
    "sentadilla-carga",
    "Sentadilla con carga opcional",
    "fuerza",
    "Sujeta la carga cerca del pecho si ya dominas el gesto. Flexiona caderas y rodillas y vuelve con control.",
    "Usa solo el peso corporal y reduce profundidad."
  ],
  [
    "bisagra-carga",
    "Bisagra con mancuernas",
    "fuerza",
    "Desplaza la cadera atrás y mantén las mancuernas cerca de las piernas. Vuelve sin arquear el tronco.",
    "Practica el gesto sin carga."
  ],
  [
    "zancada-estatica",
    "Zancada estática",
    "fuerza",
    "Coloca un pie delante del otro y flexiona ambas rodillas sin rebote. Alterna lados.",
    "Usa un apoyo y reduce el recorrido."
  ],
  [
    "escalon-controlado",
    "Subida a escalón con bajada controlada",
    "fuerza",
    "Apoya el pie entero en un escalón firme y controla la bajada. Alterna piernas.",
    "Usa un escalón más bajo y una barandilla."
  ],
  [
    "remo-apoyado",
    "Remo con apoyo",
    "fuerza",
    "Apoya una mano en una superficie estable y acerca el codo contrario al costado. Alterna lados.",
    "Haz el movimiento sin carga."
  ],
  [
    "flexion-inclinada",
    "Flexión inclinada",
    "fuerza",
    "Coloca las manos en una superficie firme y baja el pecho manteniendo el tronco alineado.",
    "Usa la pared como apoyo."
  ],
  [
    "empuje-suelo",
    "Empuje de mancuernas en el suelo",
    "fuerza",
    "Túmbate con rodillas flexionadas, baja los brazos hasta tocar suavemente el suelo y vuelve a empujar.",
    "Cambia a flexiones en pared si bajar al suelo resulta difícil."
  ],
  [
    "puente-controlado",
    "Puente de glúteos con pausa",
    "fuerza",
    "Eleva la pelvis, haz una pausa breve y baja con control.",
    "Reduce la altura y omite la pausa."
  ],
  [
    "control-contralateral",
    "Extensión contralateral",
    "fuerza",
    "Desde cuatro apoyos, extiende brazo y pierna contrarios sin girar el tronco. Alterna lados.",
    "Mueve solo el brazo o solo la pierna."
  ],
  [
    "transporte-bilateral",
    "Caminata con carga bilateral",
    "fuerza",
    "Camina con una carga manejable en cada mano por una zona despejada.",
    "Camina sin carga."
  ],
  [
    "bici-continua",
    "Bicicleta estática a ritmo sostenido",
    "resistencia",
    "Pedalea a un ritmo controlado que puedas mantener sin perder la técnica.",
    "Reduce la resistencia o acorta el bloque."
  ],
  [
    "caminata-viva",
    "Caminata a paso vivo",
    "resistencia",
    "Camina en terreno llano a un ritmo sostenido y ajusta la velocidad si cuesta hablar.",
    "Vuelve a un ritmo cómodo."
  ],
  [
    "intervalos-bici",
    "Cambios de ritmo en bicicleta",
    "resistencia",
    "Alterna tramos ágiles y suaves sin llegar al esfuerzo máximo.",
    "Sustituye por pedaleo continuo cómodo."
  ],
  [
    "caminata-suave",
    "Caminata suave",
    "vuelta-calma",
    "Reduce el ritmo gradualmente hasta recuperar una respiración cómoda.",
    "Acorta el trayecto y elige terreno llano."
  ],
  [
    "movilidad-final",
    "Movilidad suave de hombros y cadera",
    "vuelta-calma",
    "Mueve hombros y caderas dentro de un recorrido cómodo, sin rebotes.",
    "Haz movimientos más pequeños con apoyo."
  ],
  [
    "respiracion-final",
    "Recuperación con respiración natural",
    "vuelta-calma",
    "Adopta una postura cómoda y deja que la respiración recupere su ritmo.",
    "Hazlo sentado."
  ]
].map(
  ([id, title, group, instruction, adaptation]) => Object.freeze({
    id, title, group, instruction, adaptation, reviewStatus: "editorial-pending"
  })
));

export const ADVANCED_ROUTINES = Object.freeze([
  [
    "empezar",
    "fuerza",
    "Fuerza de cuerpo completo",
    [
      "marcha-progresiva",
      "bisagra-tecnica"
    ],
    [
      "sentadilla-carga",
      "remo-apoyado",
      "flexion-inclinada",
      "puente-controlado"
    ],
    [
      "caminata-suave",
      "movilidad-final"
    ]
  ],
  [
    "empezar",
    "hipertrofia",
    "Fuerza con técnica controlada",
    [
      "movilidad-escapular",
      "bisagra-tecnica"
    ],
    [
      "bisagra-carga",
      "zancada-estatica",
      "empuje-suelo",
      "remo-apoyado"
    ],
    [
      "movilidad-final",
      "respiracion-final"
    ]
  ],
  [
    "empezar",
    "resistencia",
    "Resistencia continua",
    [
      "marcha-progresiva",
      "ensayo-escalon"
    ],
    [
      "caminata-viva",
      "bici-continua",
      "control-contralateral"
    ],
    [
      "caminata-suave",
      "respiracion-final"
    ]
  ],
  [
    "mantener",
    "fuerza",
    "Fuerza y estabilidad",
    [
      "bisagra-tecnica",
      "ensayo-escalon"
    ],
    [
      "escalon-controlado",
      "bisagra-carga",
      "flexion-inclinada",
      "transporte-bilateral"
    ],
    [
      "caminata-suave",
      "movilidad-final"
    ]
  ],
  [
    "mantener",
    "hipertrofia",
    "Empuje, tracción y piernas",
    [
      "movilidad-escapular",
      "marcha-progresiva"
    ],
    [
      "sentadilla-carga",
      "empuje-suelo",
      "remo-apoyado",
      "puente-controlado"
    ],
    [
      "movilidad-final",
      "respiracion-final"
    ]
  ],
  [
    "mantener",
    "resistencia",
    "Resistencia y control del tronco",
    [
      "marcha-progresiva",
      "movilidad-escapular"
    ],
    [
      "bici-continua",
      "caminata-viva",
      "control-contralateral"
    ],
    [
      "caminata-suave",
      "respiracion-final"
    ]
  ],
  [
    "mejorar",
    "fuerza",
    "Fuerza con trabajo unilateral",
    [
      "bisagra-tecnica",
      "ensayo-escalon"
    ],
    [
      "zancada-estatica",
      "remo-apoyado",
      "escalon-controlado",
      "transporte-bilateral"
    ],
    [
      "caminata-suave",
      "movilidad-final"
    ]
  ],
  [
    "mejorar",
    "hipertrofia",
    "Bloque de fuerza con carga elegida",
    [
      "movilidad-escapular",
      "bisagra-tecnica"
    ],
    [
      "bisagra-carga",
      "sentadilla-carga",
      "empuje-suelo",
      "remo-apoyado"
    ],
    [
      "movilidad-final",
      "respiracion-final"
    ]
  ],
  [
    "mejorar",
    "resistencia",
    "Resistencia con cambios de ritmo opcionales",
    [
      "marcha-progresiva",
      "ensayo-escalon"
    ],
    [
      "caminata-viva",
      "intervalos-bici",
      "control-contralateral"
    ],
    [
      "caminata-suave",
      "respiracion-final"
    ]
  ]
].map(
  ([mode, focus, title, warmup, main, cooldown]) => Object.freeze({
    id: `avanzado-${mode}-${focus}`,
    mode,
    focus,
    title,
    requiresReadinessCheck: mode === "mejorar",
    sections: Object.freeze([
      Object.freeze({ name: "calentamiento", exerciseIds: Object.freeze(warmup) }),
      Object.freeze({ name: "principal", exerciseIds: Object.freeze(main) }),
      Object.freeze({ name: "vuelta-calma", exerciseIds: Object.freeze(cooldown) })
    ])
  })
));

