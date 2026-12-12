# EduMoney: paridad funcional Web, iOS y Android

## Alcance y estado

El propietario autorizó llevar a las aplicaciones nativas las funciones activas de la Web y conservar la coherencia de la sincronización. Se mantiene la regla de no cambiar otros elementos por iniciativa propia. Esta entrega implementa los equivalentes nativos y prepara su código; no significa que una aplicación ya instalada haya recibido una actualización. Las actualizaciones OTA están desactivadas en app.json.

No se han publicado cambios de la Web, modificado cuentas reales, cambiado esquemas ni fórmulas financieras, realizado cobros o activado nuevos permisos de propietario. No se reactiva preparación de planillas ni compras nuevas; se conservan los accesos históricos existentes.

| Función | Implementación nativa | Comprobación y límite |
|---|---|---|
| Importar CSV bancario | Selector de archivos, columnas, fechas y vista previa | Parser y BankStore compartidos. Importar no crea ingresos ni gastos. Pruebas SQLite y lector de archivos simulado. |
| Conciliar | Vincular, revisar cambios, excluir, clasificar transferencias y confirmar movimientos nuevos | Misma lógica y prevención de duplicados de Web; separación personal/negocio. |
| PDF y Excel | Archivos reales PDF/OOXML y diálogo nativo para guardar/compartir | Generación de documentos probada; diálogo real pendiente de dispositivo. |
| Presupuesto mensual | Simulación, distribución, categorías, subcategorías, recomendaciones, historial, plantillas, gastos anuales, proyección y salud financiera | BudgetStore y domain compartidos. Pruebas comparan literalmente las operaciones financieras de los controladores Web y nativos. |
| Escanear desde dashboard futurista | Cámara/fotos, revisión, duplicados y guardado sin navegación intermedia | Mismo DocumentStore y ReviewForm. Prueba de flujo con lector simulado; no llamadas pagadas de IA. |
| Dashboard, temas y metas | Tema Crash Boat, paisaje solar, luna/faro, pista de progreso, celebración y archivo de calendario | Preferencias existentes y cálculos de metas compartidos. Animaciones se detienen en segundo plano y con movimiento reducido. |
| Sincronización | Recepción automática en primer plano cuando no hay superficies editables | Tablas compartidas versión24. Se conserva revisión explícita de conflictos; no se mezclan copias a ciegas. |
| Protección de borradores | Registro de formularios y veto dentro de la transacción de restauración | Una apertura durante la recepción revierte la transacción entera. Pruebas verifican movimientos, extractos y vínculos intactos. |
| Seguridad | Cambio de contraseña con verificación previa, biometría local, acceso local sin conexión y bloqueo configurable | Tokens y contraseña nunca se persisten. El verificador local usa el módulo PBKDF2 nativo existente de600000 iteraciones y dominio separado. Biometría usa el almacén seguro con autenticación del sistema. |
| Administración | Usuarios, solicitudes de eliminación, segundo factor, lector compartido, revisión editorial y reglas | Se conservan los controles del servidor. No se autoriza automáticamente un dispositivo ni se crea otro administrador. Solo se probaron transportes simulados, no acciones reales sobre usuarios. |
| Investigación de jurisdicción | Solicitud autenticada desde la app nativa | Bajo demanda y con la misma caché mensual del servidor. No se investigaron anticipadamente otras jurisdicciones. |
| Funciones financieras existentes | Ingresos/gastos, fondos, efectivo, IRA, deudas, facturas, nómina, cuentas por pagar, guía e informes para el contable | Conservan sus motores y tablas compartidos; no se sustituyen por una segunda contabilidad. |

## Datos y sincronización

Los extractos usan bank_statements, bank_rows y bank_matches, ya incluidos en BACKUP_TABLES versión24. Los planes e historiales presupuestarios utilizan sus tablas existentes. No hay una nueva migración, ni una nueva copia paralela de movimientos. Las transferencias internas conservan su clasificación y no se convierten en otro ingreso/gasto.

La recepción pasa por comprobaciones de esquema, referencias, integridad financiera, versión de la copia local y estado editable. El veto se comprueba dentro de la transacción antes de reemplazar datos y antes de terminar; si se abre un formulario, hay rollback y reintento posterior. Los conflictos reales siguen requiriendo revisar las dos copias.

La autorización del sistema operativo, claves privadas, permisos de cámara/notificaciones, biometría, verificador local y tokens no se sincronizan. Las fechas y registros sí comparten el mismo esquema; cada dispositivo reconstruye sus recordatorios conforme a su permiso local.

## Acceso local y administración

El acceso sin conexión abre únicamente los registros de la cuenta ya vinculada en esa instalación, con la última contraseña verificada o biometría previamente activada. No fabrica un JWT ni una autorización de servidor. El lector que exige sesión y las funciones de cuenta verifican esa sesión. Las funciones administrativas mantienen la autorización de propietario que corresponda a cada endpoint.

El segundo factor usa las rutas Auth documentadas por Supabase y verifica de nuevo al usuario. Una respuesta posterior a cerrar sesión no puede reactivar la sesión. La clave TOTP se mantiene solo en el formulario y no se incluye en respaldos ni registros de pruebas. Su configuración real debe hacerla privadamente el propietario.

Los dispositivos de administración del lector y de educación conservan el mecanismo existente de token privado y huella pública. Crear una huella no concede acceso: si el servidor no autoriza el dispositivo, devuelve403. Esta entrega no cambia la lista de autorizaciones ni sustituye credenciales de un dispositivo existente.

## Qué está comprobado y qué no

El inventario de61 variantes Web y sus equivalentes está en evidence/native-web-parity/variants.json. La existencia de un archivo no certifica un recorrido: se adjuntan por separado88 casos funcionales ejecutados, incluidas repeticiones. Hay pruebas SQLite, criptografía de respaldo, conciliación, generación PDF/Excel, archivos nativos simulados, controles presupuestarios, autenticación, MFA, acceso local, veto de recepción y navegación del escáner. TypeScript y ESLint se ejecutan sobre la entrega.

Las exportaciones JavaScript/Hermes no son APK/IPA firmados ni pruebas de funcionamiento en teléfonos reales. Se contabilizaron88 casos de pruebas, un recorrido de navegador y11 intentos de compilación por plataforma, para un total conservador de100; no se ejecutarán más casos en este bloque. La exportación final terminó correctamente para iOS, Android y Web. También se comprobó el arranque de su Web exportada en Chromium: acceso visible y cero errores JavaScript. Esa prueba no inició sesión con una cuenta real. Dos intentos de la exportación conjunta detectaron imports de configuración Web que el bundler intentaba resolver como archivos locales; las anotaciones @metro-ignore conservan su carga desde el servidor sin eval, sin relajar CSP y sin cambiar el acceso publicado.

Quedan fuera de esta comprobación: entrada real con una cuenta de prueba vacía, diálogo biométrico y selector/compartir en dispositivos reales, permisos de cámara/voz y notificaciones, firma Apple/Google y distribución de la nueva instalación. No se usaron cuentas reales para sustituir esas pruebas.

El texto a voz y el dictado dependen de capacidades locales verificables y modelos instalados. No se activa un motor remoto ni se descargan modelos por iniciativa propia para aparentar compatibilidad. Se mantiene la alternativa manual. Las notificaciones locales existentes no equivalen a haber configurado APNs/FCM remotos: esas credenciales y capacidades siguen siendo un trabajo de plataforma, no están activadas en esta entrega.

## Referencias técnicas

- Supabase Auth: https://github.com/supabase/auth-js/blob/master/src/GoTrueClient.ts — consultado el12 de diciembre de2026 para enroll/challenge/verify/unenroll/listFactors.
- No se pudieron consultar las páginas oficiales de Expo58; los intentos con las páginas latest respondieron HTTP403 desde este entorno. Se revisaron las declaraciones y el código instalados del SDK58.0.23 y se reutilizaron los mismos APIs de archivos, documentos, compartir y almacén seguro que ya tenía EduMoney. No se cambió el SDK ni se instaló otra dependencia.
- El generador scripts/prepare-native-budget.py se invoca solo cuando un cambio Web autorizado requiere actualizar su presentación nativa; no modifica datos y no se ejecuta al iniciar la app.
