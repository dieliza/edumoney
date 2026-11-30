# CSV, conciliación, informes y preparación comercial — 30 noviembre 2026

Base Web: v173. Fuente del Site: eb78cd6632c319006e70ccc1daeeabc9b4f4aa6c. Versión publicada: v174 (despliegue confirmado; entorno revisión 4 conservado). Se mantiene el mismo Site y audiencia pública; sin nuevas claves, cargos ni cambios a los datos del servidor de usuarios.

## Entregado

- En Mi dinero → Historial: importar extractos CSV de USD, seleccionar columnas y formato de fecha, revisar previamente y confirmar. Hasta 2 MB / 5,000 filas por extracto. Procesamiento local; no se envían extractos a Stripe ni a IA.
- Importar solo guarda evidencia, sin crear ingresos o gastos. Reimportar el mismo extracto con igual etiqueta y ámbito no lo duplica. Las filas pueden vincularse a transacciones existentes o clasificarse como transferencias internas/exclusiones con motivo. Registrar una transacción nueva requiere confirmación expresa; similitudes requieren confirmación adicional. El registro financiero y su vínculo son atómicos.
- Conciliación: saldos inicial/final del extracto, diferencia aritmética, vínculos pendientes y avisos si se edita o elimina la transacción. Desvincular conserva el movimiento y registra el motivo. Una diferencia cero no declara conciliadas las filas sin revisar.
- Separación personal/comercial. En negocio se requiere titular y la revisión contributiva queda pendiente. Compras con tarjeta de crédito no pueden vincularse como débitos bancarios para contabilizarlas por segunda vez.
- Informes por fechas en PDF multipágina y Excel OOXML real, con resumen, transacciones vigentes y conciliación. Las transferencias no se suman como ingresos ni gastos; préstamos y pagos de deuda se muestran separados. Excel guarda texto como texto, nunca como fórmula ejecutable. Se añaden PDF/Excel a las exportaciones existentes para el contable en Web; se conservan JSON/CSV y los formularios nativos.
- Esquema local 24 y respaldo cifrado compatible con formatos anteriores. Migración aditiva sin borrar registros. Los extractos normalizados y su auditoría se incluyen en respaldo/sincronización existentes.
- En Configuración → Ayuda: planes de pago único Personal $24.99 / Pro Negocio $39.99. Catálogo y backend preparado para Checkout, restauración verificada, notificaciones firmadas e idempotencia. Cuenta autorizada: PR Fun Explore. Ventas desactivadas.
- Alcance contributivo explícito en la entrevista existente. Fuente de instrucciones PR 2025 actualizada a la revisión gubernamental de 1 abril 2026; no se alteraron fórmulas ni se aprobaron reglas nuevas. Se conserva revisión mensual y aprobación exclusiva del propietario para reglas investigadas.

## Pruebas y límites

Validación total: 94 ejecuciones conservadoras, incluidas repeticiones, un fallo inicial de prueba de promesa (corregido y repetido con éxito) y un intento de validación ZIP interrumpido (repetido con éxito). No suite completa ni CI masivo.

- 19 casos bancarios distintos: parser, importación, separación, atomicidad, duplicados, conciliación, cambios/eliminaciones, migración y respaldos 24/23.
- 5 casos de informes: fechas, totales, Excel sin fórmulas y PDF multipágina.
- 9 comprobaciones contributivas independientes: tramos regulares 2025, umbral 92/95%, ausencia de herencia automática a 2026/créditos desconocidos.
- 10 casos comerciales distintos con proveedor simulado: autenticación, origen, términos vigentes, importes, idempotencia, restauración propia, reembolso, firma, antigüedad y sesiones sin resolver. No se ejecutaron compras reales.
- Regresión de educación (9) y planilla existente (14), aprobadas.
- Verificación del artefacto (3): montaje del dashboard, recepción de cambios/limpieza, errores controlados, lector protegido y coherencia de los service workers. Sintaxis del Worker comprobada.
- Producción (3): catálogo sin ventas habilitadas, acceso anónimo rechazado y nueve archivos del manifiesto coincidentes por SHA-256. No sustituye la prueba en navegador.
- API empaquetada (2): catálogo de pago único desactivado y denegación anónima. ZIP/CRC/XML de Excel comprobados independientemente con Python.
- TypeScript y ESLint de los archivos afectados, aprobados.
- 1,465 fábricas de módulos ajenas a los cambios conservadas; no reemplazo completo del dashboard, Facturas, Deudas ni lectores.

No hay cuenta de prueba vacía designada ni controlador de navegador disponible en esta sesión. **No se certifican recorridos autenticados, Safari/iPhone/iPad/Android físicos ni apertura en Microsoft Excel.** La validación ZIP/PDF y del artefacto no sustituye esas pruebas.

## Pendiente para cerrar los puntos 4 y 5

1. Nombre legal del vendedor y correo de soporte: el propietario los proporcionará después. Aprobar textos completos de términos, privacidad y reembolsos; confirmar tratamiento de IVU/sales tax. No se inventaron estos datos.
2. Crear/configurar productos y precios de pago único, webhook y credenciales del servidor de forma segura; verificar Checkout/activación de derechos en entorno de prueba antes de habilitar ventas. No se crearon productos en modo real, no se emitieron cargos y no se restringieron retroactivamente funciones actuales. La matriz contractual de funciones de cada plan y su aplicación comercial final siguen pendientes.
3. Validación contributiva integral: no certificadas deducciones IRA, todos los anejos, redondeo oficial, mapeo completo 482, casos comerciales ni reglas federales/estatales no aprobadas. No investigar anticipadamente todos los estados. Las pruebas salariales parciales no convierten la herramienta en software certificado para radicar.
4. Pruebas autenticadas de los recorridos anteriores con cuenta vacía y dispositivos/navegadores reales.
5. El Worker está cerca de su límite de tamaño vigente. Antes de ampliar contenido, revisar su empaquetado conservando los recursos y versiones de actualización; no borrar información de usuarios.

Fuentes oficiales: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf (páginas impresas 20–21), https://hacienda.pr.gov/sites/default/files/individuos_2025_rev._20_jun_25_informativo.pdf y https://docs.stripe.com/webhooks . El formulario informativo no es una planilla radicada.
