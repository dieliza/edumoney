# Recuperación nativa y validación del lector — 9 de diciembre de 2026

Este bloque continúa la preparación de la aplicación nativa. No publica cambios en EduMoney Web, no genera binarios firmados y no activa servicios nuevos.

## Cambios

- El código del otro dispositivo se revisa antes de cambiar el enlace. La revisión usa reviewRecovery, conserva la configuración actual y requiere escribir REEMPLAZAR para recibir la copia. La recuperación no ofrece sobrescribir el respaldo ajeno con la copia local. Cancelar conserva ambas copias. El cliente sigue verificando la revisión remota y los cambios locales antes de restaurar.
- Se distingue mostrar el código actual de introducir un código para revisión. Se reutilizan los controles de la pantalla; las operaciones tienen exclusión inmediata para evitar solicitudes repetidas por doble pulsación. Se pueden crear explícitamente enlaces nuevos cuando no hay uno configurado.
- Pausar deja intactos código, revisión, vínculo de cuenta y modo manual. Reactivar utiliza el mismo enlace. Estas acciones son explícitas; no cambian preferencias automáticamente ni borran copias del servidor. Una solicitud ya en curso puede terminar mientras se pausa.
- Un código sin respaldo (404), eliminado (410) o incompleto devuelve instrucciones específicas sin cambiar el enlace ni abrir datos locales para restaurarlos.
- Antes de preparar una propuesta, el lector nativo valida el contrato existente del documento, importes, fechas, listas y desglose. Una respuesta inválida no llega a las operaciones de guardado. Los importes no reconocidos permanecen null y requieren revisión; no se calculan valores ausentes.
- El plazo del lector cubre cabeceras y consumo del JSON. Un cuerpo de respuesta detenido ya no mantiene indefinidamente la lectura. Las solicitudes siguen usando el bearer de la cuenta y enviando solo la imagen requerida; no se modifican reglas del servidor, credenciales, cuotas ni fórmulas financieras.

## Verificación

33 casos distintos quedan validados; se ejecutaron 36 casos contando repeticiones. El primer recorrido detectó que un fixture antiguo omitía campos obligatorios de períodos; se completó el documento ficticio y los seis casos finales del lector aprobaron. No quedan fallos abiertos. TypeScript y ESLint dirigidos aprobaron.

Se empaquetó JavaScript de producción para iOS y Android y se repitió después del ajuste final de mensajes de recuperación. Se conserva la comprobación de preparación beta. Los hashes y registros están en evidence/native-recovery-reader/. Son paquetes JavaScript, no IPA/APK/AAB instalables ni pruebas de dispositivos físicos.

No se iniciaron sesiones de usuarios reales, no se leyeron respaldos privados y no se realizaron solicitudes de IA de pago, correos reales ni transferencias bancarias. La Web publicada sigue en la versión 245. El código nativo necesita una compilación nueva para instalar estos cambios.

## Lo que sigue pendiente

La firma y distribución requieren vincular el proyecto y las cuentas Apple Developer/Google Play del propietario. Restan compilaciones firmadas, revisión de firma/versiones y pruebas con una cuenta vacía designada en iPhone, iPad y Android. Siguen pendientes APNs/FCM, compras/restauración nativas y los requisitos comerciales/de privacidad y eliminación de cuenta que correspondan.

La recepción periódica nativa continúa sin reemplazar registros automáticamente mientras no exista seguimiento completo de borradores/formularios. Sincronizar ahora permite la recepción explícita; los conflictos reales se revisan manualmente. No se anuncia sincronización instantánea nativa ni disponibilidad sin conexión al iniciar sesión.
