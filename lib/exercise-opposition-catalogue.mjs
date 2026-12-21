// General preparation routes. Official requirements belong to a separate, sourced convocatoria.
export const OPPOSITION_ROUTES = Object.freeze([
  {
    id: "carrera",
    title: "Carrera y resistencia",
    warmup: "Camina y pasa gradualmente a un trote cómodo.",
    practice: "Alterna tramos de carrera cómoda con recuperación caminando. Anota el tiempo y la distancia si los has medido.",
    cooldown: "Baja el ritmo hasta volver a caminar cómodamente.",
    adaptation: "Alterna marcha suave y marcha viva."
  },
  {
    id: "agilidad",
    title: "Agilidad y cambios de dirección",
    warmup: "Camina y ensaya pasos laterales cortos.",
    practice: "Coloca marcas planas sobre suelo seco y despejado. Recorre el trazado a ritmo controlado, frenando antes de cada giro.",
    cooldown: "Camina en línea recta a ritmo suave.",
    adaptation: "Amplía los giros y recorre el trazado andando."
  },
  {
    id: "fuerza",
    title: "Fuerza y control corporal",
    warmup: "Ensaya sentadillas y empujes sin carga.",
    practice: "Combina sentadilla controlada, empuje inclinado y remo con apoyo estable. Descansa antes de repetir si pierdes el control del gesto.",
    cooldown: "Camina suavemente y mueve los hombros sin forzar.",
    adaptation: "Usa una silla estable para la sentadilla, la pared para el empuje y reduce la carga del remo."
  },
  {
    id: "natacion",
    title: "Técnica de natación",
    warmup: "Empieza con nado fácil en una piscina vigilada si ya sabes nadar.",
    practice: "Alterna tramos cómodos de técnica y descansos en el borde. Registra la distancia completada y el estilo que practicaste.",
    cooldown: "Acaba con un tramo suave o descansa en el borde antes de salir.",
    adaptation: "Acorta el tramo o practica con supervisión de un instructor."
  }
].map(Object.freeze));

export const OPPOSITION_MODES = Object.freeze({
  empezar: "Familiarízate con el movimiento y elige una variante que controles.",
  mantener: "Repite una sesión conocida y compara el esfuerzo en condiciones parecidas.",
  mejorar: "Revisa esfuerzo, fatiga y molestias antes de decidir un cambio. Ajusta una sola variable cada vez."
});
