# Facturas: fecha de pago, eliminación y avisos

Base: EduMoney Web243. Se reutilizan Cuentas por pagar, Calendario de Mis facturas, campana, registros de pagos, lector y servicio push ya publicados.

## Fechas y pagos

Fecha de emisión, fecha de vencimiento y fecha de pago programado son datos distintos. La frecuencia y el intervalo pertenecen al pago programado. Se retiró Fin de la serie del formulario; los límites históricos ya guardados se conservan cuando no cambia la programación. En facturas anteriores, la fecha programada usa su vencimiento hasta que el usuario la edite.

Las repeticiones se generan sobre la fecha de pago y mantienen la distancia entre pago y vencimiento; no confunden estos datos con la fecha real del pago registrado. Programar no envía dinero ni registra gastos. «✓ Ya pagué» abre la confirmación de pago existente, admite abonos y solo muestra Pago realizado cuando los pagos registrados cubren el bruto. Un abono continúa pendiente.

## Eliminación

Eliminar factura aparece en el listado y en su edición, con la misma confirmación reutilizada. Retira la factura de pendientes y de los avisos, detiene su serie y retira previsiones sin pagos de esa serie. Conserva el historial y los movimientos financieros ya registrados. Una previsión con abonos conserva el pendiente; no se borra una salida real de dinero al eliminar una factura. La operación es atómica, comprueba versión/negocio y admite reintentos sin duplicación.

## Calendario y notificaciones

Los pagos programados se incluyen automáticamente en el calendario existente. La campana presenta avisos tres días antes, el día del pago, al día siguiente si falta confirmar y al vencer. Fechas coincidentes se unifican. Los avisos muestran pago programado, vencimiento y acceso a la factura correcta. Los identificadores cambian por fase para que haber leído el primer recordatorio no oculte los posteriores. Una factura vencida conserva la advertencia aunque su pago se haya programado para después.

El mismo plan alimenta las notificaciones locales nativas y el servicio Web Push existente. Guardar reutiliza el flujo de permiso desde el gesto del usuario; guardar/pagar/eliminar actualiza la bandeja y el plan. El cliente mezcla facturas personales, metas y cuentas por pagar sin reemplazar las otras categorías. Pagos completos o eliminaciones retiran los avisos futuros; los abonos y reversiones se reflejan al recalcular.

No se añaden proveedores push, credenciales, administradores, cuotas ni permisos adicionales. Se mantienen la verificación del dispositivo, cifrado, claves no extraíbles, firma del despachador, lista de destinos permitidos y límites ya existentes (48fechas/90días en Web; los diferidos se informan en Configuración). Al servidor llegan identificadores derivados con el secreto del dispositivo y horas UTC: no nombres, importes, referencias ni documentos. La pantalla bloqueada conserva mensajes genéricos; los detalles y la fecha de vencimiento están en la app. No se enviaron mensajes reales de prueba a usuarios.

Requisitos reales: internet para sincronizar cambios con la cola remota, permiso del dispositivo y, en iPhone/iPad, PWA instalada/abierta desde su icono. La primera autorización no se puede conceder por código. El dispositivo/conexión pueden demorar entregas; las horas que ya pasaron no se envían retroactivamente. Si no se concede el permiso, las fechas permanecen guardadas y se informa cómo revisar la activación. Los controles generales permanecen en Configuración y la preferencia de bandeja se respeta.

## Validación

Pruebas dirigidas: separación de fechas, compatibilidad anterior, fases y privacidad, pago/abono/reversión, vencimiento anterior al pago, borrado con y sin pagos, serie con abono, idempotencia, certificados y artículos existentes. Se ejercita el cliente push real extraído de243 con puertos simulados, comprobando mezcla, identificadores opacos y cancelación, sin enviar push real. TypeScript y ESLint requeridos; paquete final y recursos HTTP verificados antes de cierre. No se dispone de cuenta vacía designada ni control de navegador/dispositivo físico para acreditar una entrega real en iPhone/Android. No se presenta esa prueba como aprobada.

Cierre previo a publicación:41casos dirigidos aprobados;10comprobaciones finales del paquete y3obligatorias de dashboard/lector/PWA aprobadas; TypeScript y ESLint aprobados. Incluyendo empaquetados y lectura de producción:58casos antes de publicar y2reservados para verificación final. Build payable-payment-reminders-49820e833613, 29201905bytes; profundidad máxima de deltas8.
