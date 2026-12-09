# EduMoney: TestFlight y Android — revisión del 9 de diciembre de 2026

No se publicó ni compiló un binario de tienda durante esta revisión. No se consultaron credenciales privadas ni se generaron cargos. El análisis distingue tres productos:

| Producto | Evidencia | Estado |
|---|---|---|
| Web/PWA actual | Site EduMoney, producción 244 al inicio de la revisión | Producto Web publicado; no es un archivo que pueda subirse directamente a TestFlight |
| Aplicación Expo nativa | app.json, eas.json, ios/, android/, código y módulos propios | Base nativa real, no beta de tienda validada ni firmada en este trabajo |
| Android Web Launcher | android-web-launcher/ | Abre el navegador externo; no es la app nativa completa ni una publicación comercial de Play |

## Lo que ya existe

Nombre EduMoney; identificadores iOS/Android com.edumoney.app; icono; perfiles EAS simulator, preview y production; Android production configurado como app-bundle. Proyectos nativos generados, OCR local, captura y módulos de cifrado. La comprobación de scripts/verify-native.mjs aprobó SQLCipher, exclusiones de respaldo del sistema, permisos locales, dictado sin fallback remoto y PBKDF2-SHA256 nativo de 600000 iteraciones. Esto es comprobación de configuración/fuentes: no certifica un binario instalado ni una auditoría completa de dependencias.

La configuración local del SDK/RN referencia targetSdk36 y compileSdk37; el destino efectivo debe comprobarse en el AAB generado. El launcher separado declara targetSdk35.

## Antes de TestFlight

1. Verificar la membresía Apple Developer y un registro de la app en App Store Connect para el identificador correcto. Su existencia en la cuenta del propietario no pudo verificarse desde este entorno.
2. Vincular el proyecto Expo/EAS y la firma de distribución del propietario. app.json no declara extra.eas.projectId; el proyecto Xcode no declara DEVELOPMENT_TEAM; no hay perfil submit configurado en eas.json. Las credenciales remotas no se presumen inexistentes: no se consultaron. Cada nueva carga necesita un número de compilación único; el fuente conserva número 1.
3. Compilar para dispositivo/tienda con Xcode 26 o posterior y SDK iOS 26 o posterior, según el requisito oficial vigente desde 28 de abril de 2026. Este entorno Linux no tiene Xcode: usar EAS compatible o un Mac configurado, sin asumir que hay que comprar otro equipo.
4. Comprobar inicio/acceso, recuperación, sincronización, cámara/talonarios/facturas, permisos, notificaciones y restauración en iPhone/iPad reales. La Web usa acceso de cuenta; RequiredAccountGate.tsx nativo es un paso directo y StorageGate.tsx abre almacenamiento local: falta verificar/adaptar el acceso y enlace por cuenta antes de anunciar la misma experiencia Web.
5. Integrar el lector nativo con la autorización actual del servidor. sharedReader.web.ts incorpora receiptReaderAuthorization(); sharedReader.ts, utilizado por captura nativa, no la incorpora. No se debe quitar la protección del servidor para que funcione: se debe adaptar el cliente nativo.
6. Decidir/configurar push nativo: app.json desactiva enableRemoteNotifications, las entitlements iOS están vacías y withLocalOnly.cjs desactiva el inicio automático de Firebase. Los avisos locales existen; Web Push no equivale a APNs/FCM dentro de una app nativa.
7. Preparar descripción de beta, qué probar, contacto, instrucciones/cuenta de revisión si se requiere, privacidad, soporte, datos de uso y declaración de cifrado. Para beta externa puede requerirse Beta App Review. Revisar compras/entitlements por plataforma y región: el flujo nativo de planes no implementa compras/restauración y la pantalla comercial nativa informa que se prepara para Web; no asumir que Stripe resuelve las reglas de tienda.

## Antes de Android

Android Studio es el entorno de desarrollo y pruebas; la distribución de beta corresponde a Google Play Console, mediante prueba interna/cerrada, o a un APK de prueba controlado.

- Crear/verificar la app y la cuenta del propietario en Play Console; configurar Play App Signing y una clave de carga adecuada. El build.gradle nativo y el launcher usan firma debug para release; no presentar ese APK como publicación comercial firmada.
- Generar AAB de producción del proyecto nativo y verificar destino efectivo API 36 o superior. La página oficial de Google exige API 36 desde 31 de agosto de 2026 para apps nuevas/actualizaciones; la prórroga publicada terminó 1 de noviembre de 2026. El launcher con 35 requiere actualización si se pretende usar para Play, y su función de abrir solo el navegador requiere evaluación comercial/de políticas aparte.
- Probar acceso, lector protegido, restauración, cámara/micrófono, permisos, notificaciones y sincronización sobre dispositivos Android. El mismo trabajo de paridad/autorización nativa indicado para iOS también aplica.
- Completar privacidad, seguridad de datos, acceso de revisión, clasificación de contenido y estrategia de compras cuando corresponda. Para cuentas personales nuevas sujetas a la política de Google, antes de producción se exige una prueba cerrada con al menos 12 testers durante 14 días continuos; no confundirla con la prueba interna.

## Resultado

**La Web no está lista para enviarse tal cual a TestFlight/Play.** Hay una base nativa reutilizable y una configuración local de cifrado verificada, pero faltan firma/cuentas comprobadas, adaptación y validación de acceso/lector/notificaciones nativas, compilaciones actuales y pruebas de dispositivo. No se recomienda presentar el launcher como sustituto de la app completa. La aprobación de Apple/Google no puede garantizarse.

Fuentes oficiales consultadas: [TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/), [requisitos Apple](https://developer.apple.com/news/upcoming-requirements/), [revisión y pagos Apple](https://developer.apple.com/app-store/review/guidelines/), [publicación Android](https://developer.android.com/studio/publish), [API objetivo Play](https://support.google.com/googleplay/android-developer/answer/11926878?hl=es), [pruebas Play](https://support.google.com/googleplay/android-developer/answer/14151465?hl=es), [Expo Build](https://docs.expo.dev/build/introduction/), [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).
