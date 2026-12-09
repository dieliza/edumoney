# Privacidad y solicitudes de eliminación — 9 de diciembre de 2026

## Resultado

Se implementa una solicitud autenticada de eliminación y su revisión exclusiva por el propietario, dentro de las secciones existentes. **Es solicitud/revisión, no eliminación automática ni certificación de borrado completo.** No se borraron usuarios, documentos, copias ni movimientos reales.

El nuevo servicio edumoney-account-deletion está desplegado en el proyecto verificado kvjrxcvxwoezajarvtgb, con verify_jwt=true y comprobación adicional de identidad en el handler. La tabla edumoney_account_deletion_requests conserva solo identificadores, estado y fechas de solicitud/revisión. La comprobación posterior encontró cero solicitudes guardadas; los datos ficticios usados para verificar RLS quedaron revertidos mediante ROLLBACK.

## Flujo y seguridad

- Configuración → Privacidad permite consultar si existe una solicitud. Para enviarla se requiere reconocimiento explícito y escribir ELIMINAR CUENTA. La pantalla diferencia cerrar sesión, solicitar eliminación y eliminar datos efectivamente. Recomienda exportar lo necesario y explica que las copias locales no se borran con la solicitud.
- El servidor toma la cuenta del token verificado; no admite userId del cliente. Se vuelve a consultar el perfil de Auth y se usa app_metadata, nunca user_metadata, para reconocer al propietario. Las llamadas se limitan al tenant exacto antes de usar credenciales del servidor.
- Solo el propietario existente puede listar la cola y marcar En revisión. No se crean administradores ni colaboradores y la cuenta propietaria queda protegida. La revisión no ejecuta DELETE de Auth ni elimina archivos o respaldos.
- La clave primaria por usuario y el INSERT con resolución de conflictos conservan una sola solicitud ante doble pulsación, concurrencia o pérdida de la respuesta. Repetir no reinicia una solicitud ya revisada. Las actualizaciones de revisión conservan la fecha original al reintentarse.
- RLS permite leer solo la solicitud propia. Los clientes no tienen INSERT/UPDATE/DELETE directos y anon no tiene SELECT. La escritura pasa por el servicio verificado. Las claves de servicio no se distribuyen al navegador ni al móvil.
- El estado del cliente se valida y solo admite pending/reviewing. No interpreta una respuesta de red incierta ni un estado no reconocido como eliminación completada. La app nativa comprueba la revisión de sesión antes y después de la llamada para no aplicar resultados de una cuenta anterior.
- La página pública /account-deletion explica el mismo flujo sin instalar la app y enlaza a /settings?tab=privacy. Reutiliza el logo oficial y la preferencia de tema existente; su script lee únicamente edumoney.theme.v1 y no envía información de cuenta.

## Base y despliegue

La migración se creó mediante Supabase CLI 3.5.0. Se ajustó el nombre local a la versión asignada al aplicarla en el proyecto remoto: 20261209222751_account_deletion_requests.sql. El primer intento del CLI no pudo escribir su carpeta predeterminada en este entorno de solo lectura; se recuperó usando SUPABASE_HOME en almacenamiento temporal, sin cambiar HOME ni acceder a credenciales.

La comprobación SQL con dos UUID ficticios mostró una solicitud propia visible y cero de otro usuario. Se verificó que authenticated no puede insertar/actualizar y anon no puede leer. El endpoint vivo rechazó una consulta anónima. No se enviaron solicitudes de eliminación de cuentas reales ni se probó con una contraseña real.

La interfaz web se integra mediante los módulos existentes de Privacidad y Administración, preservando las demás funciones y módulos financieros. Las versiones nativas requieren una compilación nueva. El recibo final de publicación identifica la versión Web publicada.

## Verificación

41 ejecuciones de casos Vitest incluyendo repeticiones: 22 iniciales, 14 de cliente/sesión después de corregir tipos y 5 de tema público. Los errores iniciales de TypeScript fueron corregidos; las comprobaciones finales de tipos y ESLint dirigidas aprobaron. Se comprobaron cuatro escenarios del cliente integrado Web y se ejecutaron nuevamente los tres escenarios obligatorios del artefacto después de agregar la página pública. Los paquetes JavaScript iOS/Android también se generaron; no equivalen a binarios firmados ni a pruebas en dispositivos físicos.

No hubo cobros, correos, transferencias bancarias ni borrados reales. Las lecturas y reintentos de estado no alteran el historial financiero ni el sistema contributivo.

## Pendientes que impiden declarar terminado el requisito de eliminación

Todavía debe definirse y ejecutarse la eliminación efectiva de cuenta y datos asociados, su alcance sobre copias sincronizadas/manuales, las obligaciones de conservación aplicables y los plazos/comunicaciones. Este módulo no borra automáticamente los archivos locales ni los respaldos de otros dispositivos. No se presentan una simple revisión o la desactivación del acceso como borrado de datos.

Las políticas legales, nombre del vendedor y contacto de soporte no se inventaron. Restan la prueba autenticada con una cuenta vacía designada, la revisión del proceso efectivo por el propietario y la validación de tienda. La página pública y la solicitud son parte de la preparación, no garantía de aprobación de Apple/Google.

Fuentes oficiales consultadas: [Apple: ofrecer eliminación de cuenta](https://developer.apple.com/support/offering-account-deletion-in-your-app/) y [Google Play: requisitos de eliminación](https://support.google.com/googleplay/android-developer/answer/13327111?hl=es). La documentación de Supabase consultada incluye el changelog actual, RLS y autenticación de Edge Functions.

## Advertencia previa de seguridad

Los asesores de Supabase no detectaron un problema RLS nuevo en esta tabla. Mantienen una advertencia previa: Leaked Password Protection Disabled. No se cambió esa configuración ni se asumió un plan/precio del proveedor. Revisar su [protección contra contraseñas comprometidas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) en el proyecto correspondiente antes del lanzamiento.
