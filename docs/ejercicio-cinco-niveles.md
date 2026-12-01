# DIETEAR · Ejercicio para todos — especificación v1
Fecha: 2026-11-30. Estado: plan de referencia con alcance implementado y pendientes detallados al final.

## Experiencia
Entrada desde Actividad > Elegir entrenamiento. Tres preguntas opcionales: objetivo, experiencia y adaptaciones de movilidad. Nunca deducir capacidad solo de la edad. Cambiar nivel manualmente en cualquier momento; guardar preferencias y progreso por perfil.

## Cinco niveles
1. Movilidad suave: ejercicios sentados, movilidad articular sin dolor, levantarse de silla con apoyo si procede, equilibrio con apoyo; sesiones de 5–15 min.
2. Inicial: caminar, sentadillas asistidas, empujes de pared, fuerza básica; 10–25 min.
3. Intermedio: fuerza de cuerpo completo, cardio progresivo y movilidad; 20–45 min.
4. Avanzado: fuerza, hipertrofia, resistencia, intervalos opcionales y recuperación; volumen e intensidad editables.
5. Oposiciones: seleccionar cuerpo, especialidad, convocatoria y pruebas; no presentar marcas ni baremos como oficiales sin fuente y fecha verificadas. Preparación de carrera, circuito, fuerza, natación u otras pruebas según convocatoria.

En cada nivel: Empezar / Mantener / Mejorar, sin progresión automática obligatoria. Preguntar dificultad percibida (fácil/adecuada/difícil), dolor y fatiga antes de sugerir ajuste. Si hay dolor agudo, mareo o síntomas preocupantes: detener actividad y buscar asistencia apropiada.

## Ficha de ejercicio
ID estable, nombre, objetivo, nivel, modalidad (sentado/de pie/suelo), material, instrucciones por pasos, series/repeticiones o duración, descansos, alternativas más suaves y más exigentes, advertencias, imagen o vídeo accesible, texto para lectura por voz, velocidad de reproducción seleccionable.

## Plan semanal
Duración y días editables; calentamiento, bloque principal, vuelta a la calma; días de recuperación; registro de sesiones realizadas, esfuerzo percibido y progreso. Para movilidad reducida: alternativas con silla y apoyos estables, sin prescribir ejercicios clínicos personalizados.

## Diez entregables verificables
1. Selector de cinco niveles.
2. Subopciones Empezar/Mantener/Mejorar.
3. Catálogo con adaptaciones y filtros.
4. Planificador semanal.
5. Cronómetro, repeticiones y descansos.
6. Guías visuales accesibles y sin duplicados.
7. Narración por voz y control de velocidad.
8. Historial y gráficas.
9. Módulo oposiciones por convocatoria con fuentes oficiales.
10. Pruebas web, Android, accesibilidad y seguridad.

## Criterios de aceptación
- Un usuario puede cambiar de nivel sin perder su historial.
- Ningún ejercicio aparece sin instrucciones, alternativa y aviso pertinente.
- El modo suave se puede manejar con letra grande y controles accesibles.
- Las marcas de oposiciones incluyen organismo, convocatoria, fecha y URL oficial.
- No se afirma que una conexión wearable existe hasta verificar permisos, sincronización y errores.
- No se activa cobro ni publicación sin validación.

## Implementación de este bloque · 30/11/2026

Este bloque incorpora los selectores, filtros y contenido educativo. El plan
anterior sigue describiendo el objetivo completo; los puntos pendientes no se
presentan como funciones disponibles.

| Entregable | Alcance del código de este bloque |
| --- | --- |
| Cinco recorridos | Movilidad suave, inicial, intermedio, avanzado y oposiciones; IDs antiguos conservados. Oposiciones es un itinerario y no una intensidad superior. |
| Empezar / Mantener / Mejorar | Orientaciones distintas. Mejorar pide esfuerzo, fatiga y dolor/mareo, sin aumentar cargas ni cambiar nivel automáticamente. Respuestas temporales, sin registro de salud. |
| Catálogo y adaptaciones | Doce guías, material, objetivo, tres pasos o más, práctica/descanso y alternativas. Filtros de posición; sin resultados ofrece volver a todas. Acceso directo enfoca la guía bajo su fotografía. |
| Planificador semanal | Pendiente; no hay rutina completa ni carga individualizada. |
| Cronómetro y descansos | Pendiente; no se infiere una duración a partir de abrir o leer una guía. |
| Guías visuales | Se conservan ocho fotos locales diferentes con créditos. Representan categorías; las posturas y vídeos específicos siguen pendientes. |
| Narración | Resumen y pasos con ×1/×2/×3. Cerrar la ficha, cambiar filtros o navegar detiene la lectura. Preferencia compartida con las demás lecturas. |
| Historial y gráficas | Registro manual explícito existente, enlazado al informe semanal. Seleccionar recorrido o guía no crea actividad. Preferencias persistentes en el perfil local; no es una cuenta ni aislamiento familiar. |
| Oposiciones oficiales | Pendiente selección y contraste de cada convocatoria. No se incluyen baremos, marcas, pruebas máximas ni garantía de aptitud. |
| Verificación | Unitarias, compilación y recorridos de navegador en escritorio/tamaño Android. Resultados concretos en el PR; no equivale a instalación desde Play ni a validación clínica. |

Las cantidades breves sugeridas son una orientación educativa que puede reducirse,
no una prescripción por edad o diagnóstico. Las alternativas y el filtro de
posición no garantizan aptitud individual. La pauta de un profesional prevalece.
Las guías de avanzado cubren técnica y recuperación, no entrenamientos avanzados
completos. No hay cambios en cobros, permisos de dispositivos ni conexiones.

## Primer bloque de rutinas · 01/12/2026

Orden solicitado: empezar por la menor exigencia y avanzar después. En movilidad
suave se incorpora «Mi rutina sentada»: preparación, hombros, tobillos, apertura
del pecho y vuelta a la calma. La secuencia no requiere ponerse de pie, bajar al
suelo, pesas ni bandas. Las fotografías existentes siguen siendo de categoría.

- Repeticiones de 1 a 5 y pausas de 30, 45, 60, 90 o 120 segundos; valores
  iniciales de 2 repeticiones y 60 segundos de descanso. Se eligen manualmente.
- Preferencias semanales de días, conservadas con la configuración en el perfil
  local. Elegir días no crea sesiones realizadas ni recordatorios.
- Avance por confirmación, pausa/reanudación y posibilidad de terminar antes.
  El descanso permite sumar 30 segundos; llegar a cero no inicia otro ejercicio.
  Pasar a segundo plano o cerrar la rutina la pausa; cambiar nivel, modo o filtro
  cierra la sesión en curso sin guardarla.
- Lectura de cada movimiento a ×1/×2/×3. Pausar o cerrar detiene la lectura.
  En «Mejorar» no se inicia ni reanuda sin revisar las tres respuestas; dolor,
  mareo o fatiga alta impiden continuar desde ese modo. No se guardan respuestas.
- Al terminar, guardar exige introducir y confirmar los minutos realmente
  realizados, sin descansos. Admite coma decimal y evita un segundo guardado de
  la misma sesión. El registro alimenta el historial, objetivo diario e informe
  semanal. El cronómetro de pausas no se convierte en actividad.

La secuencia y las cantidades son una propuesta editorial general, no un programa
de rehabilitación ni una pauta del NHS. Se conservaron las guías existentes y se
contrastó la referencia de ejercicio sentado del NHS el 01/12/2026. La progresión
se mantiene voluntaria, sin cambios automáticos. Si una persona necesita
adaptaciones clínicas, prevalece la pauta de su profesional.

Este bloque no completa rutinas iniciales, intermedias, avanzadas ni preparación
de convocatorias: son los siguientes pasos, en ese orden. No modifica cobros,
conexiones, permisos ni el binario de Google Play. Las verificaciones concretas
se registran en el PR correspondiente; el tamaño móvil no acredita hardware real.

Referencias consultadas el **30 de noviembre de 2026**: redacción propia basada
en recursos educativos. Las instituciones no avalan DIETEAR. No se reutilizan
sus fotografías, vídeos ni programas de rehabilitación personalizados.

- NHS: [ejercicio sentado](https://www.nhs.uk/live-well/exercise/sitting-exercises/),
  [fuerza](https://www.nhs.uk/live-well/exercise/strength-exercises/),
  [equilibrio](https://www.nhs.uk/live-well/exercise/balance-exercises/) y
  [caminar](https://www.nhs.uk/live-well/exercise/walking-for-health/).
- Cambridge University Hospitals: [estabilidad y puente básico](https://www.cuh.nhs.uk/patient-information/general-stability-exercises1/).
- NCHPAD: [ejercicios de fuerza con bandas](https://www.nchpad.org/resources/strengthening-exercises-with-weights-and-elastic-resistance-bands/).
- Mayo Clinic: [postura de la montaña](https://www.mayoclinic.org/healthy-lifestyle/stress-management/multimedia/mountain-pose/vid-20453579).
