# Preparación nativa: acceso, lector y beta — 9 de diciembre de 2026

## Implementado en el código fuente

- La instalación nativa exige correo/contraseña verificados antes de montar el almacenamiento y las pantallas financieras. Se utiliza el tenant actual de EduMoney; la configuración pública se interpreta como JSON, nunca se ejecuta código descargado. Se verifica /auth/v1/user antes de admitir una sesión y se obtiene el secreto de cuenta mediante el endpoint protegido existente.
- Contraseña y tokens no se escriben en AsyncStorage, archivos, registros ni SecureStore. Los tokens permanecen en memoria; la autorización puede renovarse mientras la sesión continúe abierta. La configuración, las cabeceras y los cuerpos de respuesta tienen un plazo completo de 15 segundos. Una respuesta tardía después del cierre no puede reabrir la sesión.
- SecureStore conserva exclusivamente el vínculo del propietario con accesibilidad WHEN_UNLOCKED_THIS_DEVICE_ONLY. Una cuenta distinta queda bloqueada antes de ver los registros; no se implementó cambio de usuario sobre la misma base local. Para bases antiguas sin propietario se pide una confirmación en la aplicación antes de vincularlas. Cancelar no cambia los registros ni la sincronización.
- Cerrar sesión desde el menú existente o Configuración desmonta las pantallas protegidas y descarta la sesión de cuenta; conserva base, clave SQLCipher y vínculo. Tras 15 minutos en segundo plano se vuelve al acceso. No se anuncia borrado de la clave de SQLite ni cierre remoto global de otras sesiones.
- Registro y recuperación utilizan los endpoints de cuenta existentes. La confirmación y recuperación se completan mediante el enlace web vigente; después el usuario vuelve a entrar en la app. No se añadió un deep link de recuperación ni biometría nativa.
- El lector nativo adjunta el bearer de la cuenta verificada. Sin sesión no envía la imagen. El servidor conserva su autorización y su clave de IA; se envía solamente el documento necesario para leerlo, sin perfil financiero ni contraseña. La revisión antes de guardar sigue vigente.
- La derivación HMAC nativa produce exactamente el formato y claves del enlace web. Se reutiliza configureAccountSync y se respetan enlaces manuales y la desactivación existente. Las diferencias reales no se mezclan ni se reemplazan automáticamente.
- Perfil EAS beta para tienda con credenciales remotas, AAB Android, numeración remota incremental y perfil de envío Android a pruebas internas. Se excluyen claves de firma y artefactos históricos de los archivos Git/EAS. No se creó ni modificó un proyecto remoto, una firma o una cuenta de tienda.

## Qué se validó

Pruebas de transporte con respuestas ficticias: correo confirmado, tenant correcto, cierre y respuestas tardías, expiración/renovación concurrente, aislamiento del propietario, confirmación de datos antiguos y autorización del lector. Se contrastó el HMAC nativo con una implementación independiente y se probó nuevamente el recorrido cifrado de sincronización Web. La configuración pública publicada es compatible con el analizador nativo, sin iniciar una sesión real.

Se generaron los paquetes JavaScript de producción iOS y Android mediante Metro/Expo export:embed, con recursos resueltos. Son paquetes JavaScript, **no IPA, APK ni AAB instalables**, y no prueban SQLCipher, cámara o SecureStore en un equipo real. Se mantuvieron las comprobaciones de configuración SQLCipher, exclusiones de respaldo, OCR local y dictado. El primer intento de un test de lector falló porque el documento ficticio no incluía los campos del contrato; se corrigió el fixture y aprobaron los tres casos del archivo.

No se hicieron llamadas de IA de pago, altas reales, envíos de correos reales, cobros ni acceso a registros privados. La Web publicada permanece en la versión 245: este trabajo prepara la aplicación nativa y no necesita una actualización de la Web.

## Pendientes concretos antes de distribuir

1. Vincular el proyecto Expo/EAS del propietario y verificar Apple Developer, App Store Connect y Google Play Console. Obtener certificados/perfiles y clave de carga por los canales seguros del servicio; no introducirlos en este repositorio ni en el chat. El Gradle local generado aún utiliza firma debug; EAS debe aplicar la firma de distribución y comprobarse sobre el binario final.
2. Ejecutar compilaciones firmadas iOS y Android con las herramientas vigentes, verificar número de compilación y firma y cargar las betas. No se ejecutó EAS Build ni EAS Submit en este trabajo. No hay Xcode en este entorno Linux.
3. Probar una cuenta vacía designada en dispositivos reales: entrada, confirmación, recuperación web y regreso, cierre, cámara/galería, recibos/talonarios/facturas, SQLCipher, sincronización y restauración. El acceso al reiniciar exige conexión en esta primera implementación nativa; no se añadió un desbloqueo de cuenta sin conexión.
4. La recepción nativa periódica conserva la política existente de revisión explícita mientras no exista seguimiento de formularios/borradores nativos. Se puede recibir desde Sincronizar ahora; no se promete paridad de recepción en vivo con la Web. Mantener esta limitación visible durante la beta y probarla antes de publicitar sincronización instantánea.
5. Configurar y probar APNs/FCM si se ofrecen push nativas: siguen desactivadas; los avisos locales no equivalen a push remotas. No se solicitaron ni inventaron credenciales.
6. Completar compras/restauración por plataforma y región, privacidad y seguridad de datos, declaración de cifrado, contacto/soporte, cuenta/instrucciones de revisión y proceso de solicitud de eliminación de cuenta exigido cuando corresponde. No se eliminan cuentas o registros para satisfacer una comprobación.
7. Confirmar que la experiencia nativa tenga las funciones y el diseño que se ofrecerán en la tienda; empaquetar JS no certifica que la Web y la app nativa sean idénticas. La aprobación de la tienda no está garantizada.

## Comandos preparados (no ejecutados remotamente)

Después de vincular el proyecto y las credenciales del propietario: `npx eas-cli@latest build --platform ios --profile beta` y el equivalente `--platform android`; revisar la firma y el binario antes de `submit --profile beta`. No usar `--auto-submit` antes de completar las comprobaciones. No crear un proyecto EAS duplicado si ya existe uno.

Fuentes consultadas: Expo SDK 58, SecureStore SDK 58, índice llms de Expo, configuración eas.json, credenciales locales/remotas y gestión de versiones. Véase también mobile-beta-readiness-2026-12-09.md para requisitos oficiales de Apple y Google.
