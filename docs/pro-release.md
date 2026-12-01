# DIETEAR PRO: informe semanal de registros

El informe está en Para mí → Premium y enlazado desde las herramientas de
Progreso. Se muestra como vista previa sin pago durante la preparación de PRO.
No concede una licencia ni representa una suscripción activa. Conserva el
catálogo y las herramientas existentes.

## Datos y límites

- Siete fechas de calendario, elegidas por la persona. Las comidas confirmadas
  se deduplican y se filtran por fecha local. Las raciones se aplican una vez.
- Se incluyen los once nutrientes que admite actualmente el diario, con
  cobertura por nutriente y subtotales cuando faltan datos. Una cifra completa
  se refiere a las entradas registradas, no a toda la ingesta real del día.
- Se suman actividad/paseo, pasos y agua anotados, incluidas las correcciones
  explícitas. No se convierten clics de objetivos en sesiones de ejercicio.
  Los duplicados de actividad/paseo con el mismo ID cuentan una vez.
- El descanso muestra la última anotación válida de cada día. «10+» conserva
  su condición de límite inferior, no se convierte en diez horas exactas.
- La gráfica permite elegir una magnitud y conserva su unidad. Los huecos no
  se representan como cero. No se resta ejercicio de calorías ingeridas, no se
  deduce composición corporal ni se atribuyen causas a los cambios.
- Los datos proceden del historial local. No se afirma una conexión de reloj
  o una medición automática.

CSV y JSON se preparan en el navegador. Exportan fechas, agregados y cobertura;
excluyen nombres, etiquetas, notas, ingredientes, identificadores y registros
clínicos. El CSV añade subtotales y una marca para límites inferiores de sueño;
usa punto y coma y coma decimal. No son una copia de seguridad completa ni una
sincronización. No se envían a un profesional ni a otro servicio.

Pendiente para PRO comercial: identidad y permisos verificados por servidor,
cuentas familiares aisladas, dispositivos reales, catálogo con nutrición
contrastada, productos/precios, Billing y compras de prueba. No basta una marca
en localStorage para activar una licencia. Los cobros siguen desactivados.

Validación: fechas y cambios de zona horaria, raciones, duplicados, correcciones,
nutrientes desconocidos, datos parciales y exclusión de datos privados; recorridos
de descarga, navegación y registros en escritorio y tamaño Android. El tamaño
Android no equivale a una prueba de instalación desde Play.
