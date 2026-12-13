# EduMoney · Bienestar, pagos y aprendizaje

13 de diciembre de 2026

- Mi bienestar vuelve a presentar los hallazgos del plan y su detalle. El aviso «Programa tus pagos» abre la deuda pendiente en el calendario. La acción «Programar pago» del detalle conduce al mismo formulario. Los avisos de presupuesto siguen su propio destino.
- Mis deudas conserva el calendario y los pagos reales. Programar guarda importe, vencimiento y, para tarjetas, el corte opcional. La operación usa la versión de la deuda existente y conserva el saldo. No crea una transacción, una factura adicional ni un débito bancario.
- Aprende contiene una entrada compacta para Salud crediticia. La guía reutiliza la elección personal guardada y solo consulta la tarjeta al abrirse. Volver a Aprende cierra la guía. No hay acceso permanente ni panel educativo dentro de Mi bienestar.
- Se conservan los datos, el esquema, las reglas de prioridad y los accesos del perfil comercial.

## Comprobaciones

- Pasaron cinco pruebas de destinos en `node --test tests/wellbeing-navigation.test.cjs`, incluidas la prioridad de presupuesto, las deudas sin completar y las preferencias anteriores.
- En la Web empaquetada se probaron la tarjeta abierta antes de entrar al calendario, el cambio de condiciones sin movimiento de dinero, un identificador inexistente, un vencimiento ya completado y los cobros programados. También se comprobó el formulario de pago existente, la privacidad y el perfil comercial con dobles de prueba. Una prueba de confirmación necesitó inicializar el sustituto de recordatorios antes de cargar la pantalla.
- Pasaron TypeScript y ESLint acotados a los módulos pertinentes, con declaraciones locales para dependencias externas. Pasaron las cinco comprobaciones del verificador del paquete en ambas compilaciones y la revisión de rutas, 89 recursos precargados y 32 alias.
- En Chromium con datos ficticios y navegación simulada se recorrieron el aviso, el detalle de bienestar, la captura de un mínimo de $25, su fecha en el calendario, la guía y la vuelta a Aprende. Se comprobó el inicio sin sesión en escritorio y con ancho de 390 px.
- Quedan fuera de estas comprobaciones las sesiones autenticadas, las compilaciones de tienda y las pruebas en equipos iOS y Android físicos. No se usaron datos reales.
