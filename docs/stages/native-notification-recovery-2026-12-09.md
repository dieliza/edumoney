# Notificaciones nativas y recuperación ante interrupciones — 9 de diciembre de 2026

## Resultado del bloque

Se completa la actualización de recordatorios después de cambios guardados, la reconciliación de avisos del sistema y la recuperación ante fallos de actualización. No se activan APNs/FCM ni se generan compilaciones remotas, binarios firmados, cargos, correos o notificaciones reales durante las pruebas. La Web publicada permanece en la versión 245; estos cambios requieren una nueva compilación nativa.

## Cambios

- BillsLifecycle nativo escucha los commits existentes, además de apertura y regreso al primer plano. Agrupa cambios próximos y conserva trabajo pendiente si llega otro commit durante la lectura. Nunca solicita permisos por abrir la app.
- La actualización de avisos informa si quedó pendiente. Los fallos de lectura o del sistema operativo se reintentan en primer plano, empezando a los 15 segundos y aumentando hasta un intervalo máximo de 5 minutos. No hay ciclos de reintento en segundo plano; se retoman al regresar. Desmontar la sesión cancela nuevas tareas, aunque una solicitud ya iniciada puede terminar.
- Se deduplican identificadores antes de aplicar el cupo existente de 48 recordatorios. Un identificador duplicado o con fecha vieja se cancela una sola vez y se reinstala una sola vez. Tras una interrupción se vuelve a consultar el estado del sistema operativo: si el aviso ya existe no se vuelve a crear.
- Las facturas pagadas, anuladas, eliminadas o sin avisos ya no conservan avisos propios programados; se retiran también los que el sistema tiene visibles. Se conservan avisos ajenos y los avisos visibles de facturas vencidas que continúan pendientes. Para negocio se reutilizan los estados, fechas y fases existentes; no se recalcula la retención ni se registra otro pago.
- Tocar un aviso nativo propio abre la pantalla existente Mis facturas una vez que la navegación está preparada. No se aceptan rutas externas del contenido del aviso, no se marca la factura como pagada y no se ejecutan movimientos financieros. Se conserva la respuesta de apertura en frío hasta poder atenderla y se evitan callbacks duplicados dentro de la sesión.
- La solicitud explícita de permiso muestra su resultado, agrupa gestos concurrentes y maneja errores sin rechazos de promesa sin atender. La autorización provisional iOS se reconoce de forma consistente. La preferencia del usuario y los permisos del sistema siguen siendo controles distintos.
- El contenido del aviso continúa siendo genérico, sin proveedor ni importe. Android utiliza visibilidad privada. No se solicitan tokens push remotos ni se incorporan servicios nuevos.

## Pruebas

54 casos ejecutados y aprobados, sin fallos abiertos. Otros 20 casos se omitieron mediante filtros y no se presentan como aprobados. Incluye controlador de reintentos, interrupción después de programar y antes de confirmar, interrupción entre cancelar/reprogramar, pago y retirada de avisos visibles, duplicados, permisos denegados/provisionales, límites existentes, acciones de notificación y rutas no confiables.

Las regresiones usan datos ficticios en SQLite y verifican recurrencia, eliminación, pagos parciales, preservación de gasto y retención de pagos ya registrados, versiones y reintentos. Se comprobaron también los ocho casos existentes de recuperación del controlador de sincronización. No se cambian sus políticas de conflicto ni la recepción nativa explícita.

TypeScript y ESLint dirigidos aprobaron. Se mantiene la comprobación de configuración SQLCipher, respaldo, permisos y dictado. Los paquetes JavaScript de producción iOS y Android se generaron y volvieron a comprobar tras el ajuste final de permiso provisional. No son IPA, APK o AAB instalables.

## Límites pendientes para la beta

Faltan cuentas y firma verificadas, binarios firmados y pruebas con una cuenta vacía designada en dispositivos físicos. Se debe comprobar entrega con pantalla bloqueada, permisos reales, cambios de zona horaria, apertura desde un aviso y comportamiento después de cerrar forzosamente/reiniciar. La hora existente es 9:00 local; no se envían avisos retroactivos y el sistema operativo puede retrasar o haber iniciado la entrega de un aviso mientras se cancela.

Los reintentos recuperan avisos y registros ya guardados; no se añade autoguardado de formularios sin confirmar ni se promete recuperar borradores tras cerrar forzosamente. El cupo existente se repone al abrir/regresar o guardar cambios, sin ejecutar tareas de fondo nuevas. Las notificaciones push nativas APNs/FCM, las compras/restauración y los requisitos de tienda siguen pendientes; avisos locales no equivalen a push remotas.

Fuentes: documentación oficial Expo Notifications para SDK 58, junto con la referencia SDK 58 ya verificada y los tipos instalados. Se reutilizan componentes, calendario, bandeja y lógica financiera existentes.
