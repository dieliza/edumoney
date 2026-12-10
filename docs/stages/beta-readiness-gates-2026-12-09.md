# Puertas de salida para la beta de EduMoney

## Preparado y comprobado en código

- Acceso nativo por cuenta, aislamiento de la instalación, cierre y protección de sesión.
- Lector nativo autorizado, validación de documentos, reintentos seguros de lectura y revisión antes de guardar.
- Recuperación de copias con confirmación; pausa sin perder código; conflictos manuales.
- Avisos locales después de commits, cancelación de avisos pagados, deduplicación y recuperación tras fallos del sistema.
- Consulta nativa del acceso comprado en el backend existente, con reembolsos y protección ante cambios de sesión. No es compra/restauración de tienda.
- Solicitud de eliminación y revisión por el propietario, con tabla aislada por usuario y endpoint autenticado. No es borrado completo.

## Pendientes de lanzamiento — alcance actualizado el10 de diciembre

1. Vincular el proyecto EAS y las cuentas del propietario de Apple Developer, App Store Connect y Play Console; comprobar firma y números únicos sobre los IPA/AAB finales. Nunca subir claves/certificados al repositorio o al chat.
2. Por instrucción del propietario, no trabajar planes de pago ni su verificación en esta preparación. No borrar registros comerciales históricos ni imponer límites nuevos.
3. El nuevo flujo programa eliminación efectiva de Auth y copia vinculada del servidor, con revocación, confirmación del propietario y reintentos. Véase account-erasure-2026-12-10.md. El alcance no incluye copias locales, exportaciones o enlaces manuales independientes; terminar política de conservación y comunicaciones antes de certificar privacidad. No ejecutar pruebas destructivas sobre cuentas reales.
4. Completar datos legales, soporte, privacidad y formularios de las tiendas con hechos verificados; no indicar que no se recoge ningún dato solo porque la base principal es local.
5. Si se ofrecen push nativas, configurar APNs/FCM y probarlas. Los avisos locales actuales no equivalen a push remotas. No solicitar permisos o tokens al abrir sin una acción o preferencia válida.
6. Verificar recorrido autenticado en una cuenta vacía designada en iPhone, iPad y Android: instalación, cuenta, cámara/talonario/factura, pago/edición/eliminación, recibos, sincronización/recuperación, bloqueo, aviso, interrupción y actualización. No presentar dimensiones emuladas o Metro como prueba de equipo físico.

## Mapa mínimo para la declaración de datos

| Información | Dónde y para qué | Pendiente de comprobar antes de declarar |
|---|---|---|
| Correo y cuenta | Supabase Auth, acceso y recuperación | Políticas, plazos y procedimiento efectivo de eliminación |
| Registros financieros | Base local cifrada; respaldos cifrados de sincronización | Alcance de copias manuales/otros dispositivos y proceso de borrado |
| Foto enviada al lector | Servidor de EduMoney y proveedor de IA para extraer datos | Condiciones vigentes del proveedor y conservación; no afirmar retención cero sin verificar |
| Compras | Stripe/backend existente; futuro flujo de tiendas | Declaraciones y obligaciones de conservación de cada proveedor |
| Solicitud de eliminación | UUID de cuenta, UUID de solicitud, estado y fechas en Supabase | Plazos y cierre efectivo del proceso, sin certificarlo solo por cambiar estado |
| Preferencias/avisos | Preferencias del dispositivo, avisos locales genéricos | Comportamiento real de permisos, pantalla bloqueada, zona horaria y reinicio |

Este mapa es técnico; no sustituye la política legal ni es una declaración ya presentada a las tiendas. No se activó analítica nueva ni se enviaron datos financieros a investigación externa.

## Comprobación del entorno

EAS CLI 28.2.0 respondió Not logged in al consultar la sesión actual. No se inició un login, no se creó un proyecto duplicado y no se ejecutaron builds o envíos remotos. Esta comprobación se refiere a este entorno y no implica que el propietario carezca de cuentas de desarrollador.
