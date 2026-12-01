# Nevera y compra: cantidades, fechas y presupuesto

Entrega del 30/11/2026. Las cantidades del plan se conservan; la vista de compra
se deriva de las existencias solo cuando se activa «Descontar cantidades de Mi
Nevera». No se descuenta inventario por planificar ni se presupone que ya se ha
consumido un ingrediente.

- Cada envase tiene ID, cantidad restante, unidad, fecha y tipo de fecha. Pueden
  coexistir envases del mismo alimento con fechas diferentes.
- La caducidad superada bloquea el envase para sugerencias y descuentos. El
  consumo preferente superado requiere revisión explícita de conservación,
  envase y alimento. Cambiar fecha/tipo elimina esa confirmación. Nunca se
  cambia la fecha por completar una revisión.
- Los registros antiguos conservan las fechas de `dietear-expiry-dates`, pero
  requieren confirmar su tipo. La clave antigua permanece intacta. No se
  inventan cantidades de los alimentos heredados.
- Se comparan nombres completos normalizados. No se sustituyen productos por
  coincidencias parciales (sal/salsa, leche/leche sin lactosa). Se convierten
  kg/g y l/ml; no masa/volumen ni unidades/peso. El stock se reparte una vez
  entre líneas duplicadas.
- El cambio de día, la modificación o retirada de un envase recalculan las
  compras pendientes. Se conservan las cantidades originales, y una compra
  marcada conserva la cantidad que se anotó al comprar.
- Los precios vacíos, inválidos o asociados a otra cantidad son desconocidos.
  Se muestra subtotal y número de precios pendientes. El margen solo aparece
  con todos los precios completos. El cero explícito es válido.
- El coste introducido es el desembolso por los envases de compra. No se calcula
  un precio por kilo ni se confunde el coste consumido con el importe del ticket.

Referencia alimentaria: [AESAN: diferencia entre fecha de caducidad y consumo
preferente](https://www.aesan.gob.es/para-la-ciudadania/preguntas-y-respuestas-frecuentes).
La app no certifica conservación ni seguridad del alimento.

Validación: pruebas unitarias de fechas, migración, unidades, cantidades,
reservas y presupuesto; recorridos de navegador en escritorio y tamaño Android
para persistencia, bloqueo por fecha, presupuesto y cambio de día. No se cambian
el binario Android, las conexiones de dispositivos ni los cobros.
