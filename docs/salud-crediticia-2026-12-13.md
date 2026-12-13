# EduMoney • Salud crediticia y tarjetas personales

13 de diciembre de 2026

## Dónde está cada función

- Mi bienestar → Salud crediticia permite elegir crear o reparar crédito, escoger el motivo, consultar recursos educativos y practicar con un estado de cuenta ficticio. Se conserva la elección personal. El enlace a Mis deudas envía solo el nombre de la pestaña.
- Mis deudas → Corte y pago de tarjetas reutiliza las tarjetas, los pagos, el calendario y los formularios existentes. Las fechas y el mínimo pertenecen a la ficha de deuda. El límite y el balance original al corte se confirman como datos auxiliares por tarjeta. El total y el período de gracia solo se aplican a las dos fechas confirmadas. Se usan los pagos asignados al mismo vencimiento. Los datos incompletos se indican y los pagos contradictorios requieren cotejo.
- El límite no se añade a ingresos ni a fondos. El simulador trabaja en memoria. Registrar pago remite al formulario existente. EduMoney no envía pagos ni consulta cuentas bancarias o informes crediticios. Ninguna pantalla requiere números de tarjeta, códigos de seguridad ni credenciales bancarias.
- Los importes de las tarjetas y la preferencia de aprendizaje reutilizan el almacén privado de preferencias de la versión 25. Se mantienen los esquemas de respaldo anteriores. Para la rama nativa que aún usaba la versión 24 se incluyen los módulos de bienestar y la migración de la versión web como dependencias.

## Verificación acotada

- 16 casos de crédito con datos ficticios. Ejecutar `node --test tests/credit-plan.test.cjs` en el árbol de la aplicación con TypeScript instalado. Incluyen fechas, límites, mínimos, ciclos, abonos, anulaciones, selección de tarjeta, datos desconocidos y persistencia.
- Tres pruebas de integración del módulo de deudas empaquetado con React y almacenes en memoria. Cubren el enlace al pago de la tarjeta elegida, el acceso directo con importes ocultos y la separación del perfil comercial.
- Dos ejecuciones del verificador de la Web, cinco comprobaciones cada una, antes y después del ajuste de ancho. Pasaron las dependencias, la inicialización de cuenta, el tablero y su limpieza, el manejo de errores y el lector protegido con los recursos fuera de línea.
- Se revisó la respuesta del servidor empaquetado. Los 89 recursos precargados están presentes. El registro y el service worker canónico se revalidan sin caché. Los 32 alias remiten al contenido correspondiente. Se conservan los manejadores de actualización y notificaciones.
- TypeScript estricto acotado a los módulos de crédito, deudas y bienestar, con tipos de React, React Native e interfaces locales para dependencias externas a la prueba. ESLint acotado a las fuentes preparadas. No se ejecutó la suite global.
- Chromium en escritorio y ancho de 390 px. Inicio sin sesión y prueba aislada de los componentes compilados con una tarjeta ficticia. Se revisaron las dos metas, el caso de atraso, la pregunta de práctica, la simulación y la actualización del estado. Se corrigió el desbordamiento horizontal. En el escenario final el ancho del contenido y de la pantalla coincidieron.
- No se usaron cuentas financieras reales ni una sesión autenticada de prueba. No se probaron pagos reales, sincronización entre equipos, compilaciones de tienda ni dispositivos físicos. Antes de integrar la rama móvil, comprobar la migración, la restauración y los recorridos autenticados en dispositivos de prueba.

## Fuentes para la guía

- [Uso de una tarjeta de crédito](https://consumer.gov/credit/getting-credit-card)
- [Períodos de gracia y adelantos de efectivo](https://www.consumerfinance.gov/ask-cfpb/what-is-a-grace-period-for-a-credit-card-en-47/)
- [Informes y puntajes de crédito](https://www.consumerfinance.gov/es/herramientas-del-consumidor/informes-y-puntajes-de-credito/)
- [Disputar errores en los informes](https://consumidor.ftc.gov/articulos/como-disputar-los-errores-de-sus-informes-de-credito)
- [Informes de crédito gratuitos](https://www.annualcreditreport.com/)

