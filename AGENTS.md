This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Límite de pruebas solicitado por el usuario

No ejecutar más de 100 casos de prueba en un bloque de trabajo, contando repeticiones y CI. Seleccionar pruebas relevantes y llevar su cuenta. No lanzar `npm run check` ni `npm test` sin filtros: la suite completa supera ese límite. TypeScript y ESLint siguen siendo verificaciones requeridas. Para nómina, usar `npm test -- tests/business-payroll.test.ts` y reservar presupuesto para los recorridos móviles y correcciones.


### Comprobación visual de etiquetas de recibos

Para el bloque `receipt-labels`, el usuario amplió el máximo a **10 casos en total**, incluidas repeticiones y comprobaciones del controlador. No repetir las tres pruebas de código aprobadas previamente; contarlas una vez en el presupuesto conservador, dejando como máximo siete casos nuevos. Ejecutar solo el escenario `receipt-labels`; no lanzar suites generales. El controlador iOS se limita a `testHttpServer` y una invocación por trabajo. Registrar el consumo antes de repetir cualquier recorrido.

Cierre de `receipt-labels`: **7 de 10 consumidos conservadoramente**, incluidos los tres casos previos y un arranque fallido sin casos iniciados. Objetivo completado en ambos simuladores; no reiniciar el contador ni repetir casos de esta corrección sin una nueva instrucción del usuario. Ver docs/stages/evidence/receipt-status-visual/execution.json.

## Anthropic: decisiones reservadas al propietario

El lector debe funcionar automáticamente para usuarios comunes. No mostrarles controles, pestañas ni rutas de configuración/activación/desconexión de API. La administración requiere autorización del propietario comprobada en el servidor; nunca distribuir la clave.
No añadir ni activar cuotas de uso (diarias, por IP u otras) sin autorización expresa del propietario. El estado predeterminado es sin cuota propia de EduMoney. Los cambios fuera del alcance solicitado o nuevas restricciones deben consultarse antes de implementarse. Ejecutar las correcciones ya ordenadas sin volver a pedir aprobación.

## Separación personal y Negocio
La parte personal debe ser sencilla, sin preguntas, botones, administración de deducciones, reglas ni orientación de Hacienda. En capturas personales (recibos, cheques, talonarios) guardar solo datos; la foto es temporal y no se inserta en document_contents ni respaldos. La solicitud keepImage no puede saltar esta política.
Solo el contexto explícito de Negocio conserva automáticamente imágenes cifradas en el dispositivo. Mantener allí los controles contributivos, Para el contable, reglas y orientación existentes. No mostrar acceso a esas funciones en Configuración general personal. Nunca borrar registros, datos o imágenes históricas sin autorización expresa.
Los datos impresos de bruto, neto y descuentos pueden conservarse como datos del documento; no convertirlos en preguntas contributivas ni recalcular la planilla personal. No enviar el perfil familiar/contributivo al lector de IA. No cambiar cálculos financieros ni la sincronización por esta separación.
No mostrar selectores de método de pago si está reconocido explícitamente en foto, voz o texto; autocompletar y mostrar resumen. Si falta o es ambiguo, preguntar. Mantener Guardar arriba, validaciones visibles y confirmación después de persistir. En la revisión personal no volver a preguntar origen ni mostrar selectores de categorías de captura. Foto o Dictado por voz nunca son categorías financieras.

## Cobros programados
La administración de cobros programados reside en Mis deudas → Cobros programados, no dentro de Nueva transacción. Reutilizar confirmación, pausa y reanudación existentes sin convertir ingresos en deudas ni modificar fechas o cálculos. Los avisos de cobros pendientes deben abrir esa pestaña.

## Entrega de actualizaciones web
Antes de publicar, comprobar las rutas reales que registra el HTML de la versión activa, no solo los archivos locales. El service worker debe registrar la ruta canónica /sw.js, usar un nombre de caché estática distinto por publicación y mantener coherentes todos los alias anteriores. Los scripts de registro y service worker deben revalidarse sin caché HTTP. Verificar que cada recurso precargado exista y preservar los manejadores de push y activación segura. No borrar IndexedDB, claves ni registros financieros para actualizar el código, ni recargar formularios sin la acción Actualizar EduMoney. Ver scripts/verify-update-delivery-site.cjs.

## Apariencia de todas las pantallas
Todas las páginas, formularios y modales deben responder al tema seleccionado (Claro, Oscuro o Automático) mediante ThemeProvider/useTheme. No fijar una pantalla completa en un tema por una imagen de referencia. Mantener contraste de textos, iconos, campos, enlaces, estados y selección en ambos temas; conservar colores semánticos como gasto/ingreso/guardar cuando sean legibles. Cambiar el tema no debe desmontar el formulario ni borrar el borrador.

## Investigación contributiva mensual

La investigación y revisión de fuentes gubernamentales oficiales será **mensual, no semanal**, para las jurisdicciones ya activadas. La programación vigente es el día 1 de cada mes a las 8:00 a. m. de Puerto Rico. La regla del servidor debe reutilizar la investigación durante ese mismo mes calendario de Puerto Rico, sin volver a investigar a los siete días. Se conserva la investigación inicial bajo demanda de una jurisdicción nueva. Toda regla nueva o modificada requiere aprobación exclusiva del propietario antes de utilizarse en cálculos; no enviar datos financieros personales a las fuentes de investigación.

## Validación de la Web publicada
Antes de publicar cambios de JavaScript de EduMoney Web, ejecutar `npm run verify:web:artifact -- <checkout-del-Site>` después de empaquetar. La comprobación ejecuta el efecto completo del dashboard del artefacto, su recepción de cambios y limpieza; verifica el lector protegido y los recursos de la PWA. No sustituye pruebas de navegador. Para el acceso Web actual usar `npm run test:web:release`; las pruebas antiguas que dependen de `enter-demo` no certifican el acceso por cuenta. Los recorridos autenticados requieren una cuenta de prueba vacía expresamente designada. No presentar WebKit o tamaños emulados como pruebas de iPhone/iPad físicos, ni declarar escenarios omitidos como aprobados. Mantener el máximo de 100 casos por bloque.

## Alcance contributivo actual: Puerto Rico

Por instrucción del propietario, completar actualmente solo la planilla de Puerto Rico y sus anejos. No desarrollar preparación ni radicación de planillas federales. Consultar referencias federales únicamente cuando una disposición de Puerto Rico las incorpore expresamente, por ejemplo límites IRA o coordinación de planes de retiro en el cálculo de Puerto Rico. No eliminar capacidades ni datos existentes de otras jurisdicciones por este alcance de trabajo.

## Eventos contributivos históricos
Por instrucción del propietario del8 de diciembre de2026, no ampliar módulos de eventos especiales anteriores a2025 (por ejemploCOVID2020) sin consultarlo. Continuar autónomamente con el trabajo contributivo aplicable desde2025, conservando la trazabilidad, bases y arrastres existentes que siguen siendo pertinentes al cálculo actual. No se elimina información histórica.

## Cambio de alcance del propietario —9 de diciembre de2026

Se suspende completar la preparación de planillas en EduMoney. El objetivo nuevo es separar ese trabajo a un repositorio Planillas, preservando el código y los datos, y conservar todas las funciones financieras existentes, IRA, nómina, obligaciones, documentos e informes para el contable. No confundir esa separación con borrar registros o retirar cálculos financieros compartidos.

El propietario autoriza una guía de gastos personales y comerciales mediante preguntas para orientar sobre posible deducibilidad. Esta autorización sustituye, para esa guía, la prohibición anterior de preguntas contributivas personales; no autoriza volver a preparar o radicar planillas dentro de EduMoney.

Cuentas por pagar de negocio debe reutilizar lo existente e incluir captura de factura, proveedor, fechas, recurrencia y retenciones según reglas verificadas de Puerto Rico. Las reglas propias por negocio/jurisdicción serán editables y se aplicarán automáticamente a operaciones futuras, con historial y vigencia; no recalcular silenciosamente pagos anteriores ni presentar parámetros del usuario como reglas oficiales verificadas. No asumir una tasa universal.

Configuración concentra preferencias generales de funcionamiento, activación/desactivación y notificaciones. Por corrección expresa del propietario, crear/editar proveedor, factura, sus condiciones y recurrencia, así como pausar/reanudar su serie, permanecen en Facturas: no mover esos formularios ni controles operativos a Configuración. No añadir pantallas administrativas vacías ni botones duplicados.

## Continuidad del trabajo y repositorio autorizado — 9 de diciembre de 2026

Después de solicitar autorización para subir el bloque nativo y guardar en adelante el código y las pruebas en el mismo repositorio, el propietario indicó: «Cuando termines este paso que estás dando ahora, tienes mi autorización para continuar al próximo paso. No tienes que preguntarme». Continuar con los trabajos encargados y guardar su código y evidencia de pruebas en el repositorio existente dieliza/edumoney, sin volver a pedir aprobación por cada bloque. Mantener los límites de pruebas y verificar el contenido antes de subir. Esta continuidad no autoriza publicar credenciales o datos financieros reales, efectuar cobros reales, crear permisos adicionales ni sustituye la configuración de cuentas/firma de las tiendas.

## Alcance comercial actualizado —10 de diciembre de2026

El propietario descartó trabajar planes de pago y su verificación en esta preparación. No volver a proponer integración de compras como requisito de este bloque ni modificar cobros/derechos históricos. EduMoney conserva orientación para clasificar gastos, sin preparar ni radicar planillas. Revisar evidencia existente antes de repetir pruebas o compilaciones; avanzar solo con pendientes no cubiertos o comprobaciones necesarias por un cambio nuevo.

## Política aprobada de privacidad —10 de diciembre de2026

Solicitudes confirmadas: plazo operativo máximo30días, con ejecución explícita del propietario. Constancias mínimas de borrado completado:12meses calendario y depuración diaria privada; no purgar solicitudes incompletas ni datos financieros con ese job. Identificar por cuenta los nuevos respaldos del servidor y permitir registrar/eliminar copias antiguas con su código; no atribuir ni borrar enlaces desconocidos por aproximación. Exportaciones externas y copias desconectadas se eliminan desde sus destinos. Mantener revocación criptográfica para no reactivar enlaces antiguos. No contratar Pro ni afirmar que se activó la protección oficial de contraseñas en el plan Free. El alta del autenticador del propietario es privada y requiere que él la complete desde Configuración, nunca compartiendo el secreto en el chat.

## Arranque JavaScript completo —12 de diciembre de2026

Antes de publicar JavaScript, comprobar también el arranque completo del artefacto en un navegador sin autenticar cuando esté disponible. Las pruebas de fábricas aisladas y HTTP no sustituyen resolver todas las dependencias del paquete:70302 faltó en249 y produjo pantalla blanca. Mantener assert-module-dependencies, la validación de mapas de verify:web:artifact y check-web-startup. No usar contraseñas reales para suplir una cuenta de prueba designada ni borrar almacenamiento para resolver una actualización de código.

## Autorización expresa y cambios limitados —12 de diciembre de2026

Por instrucción del propietario, no realizar cambios ni tomar iniciativas de modificación sin una solicitud o autorización expresa. Las autorizaciones anteriores para continuar autónomamente no autorizan cambios adicionales. Limitar cada trabajo a los elementos solicitados; conservar los demás accesos, diseño, datos y funciones. No sustituir secciones del dashboard ni agregar o retirar botones por iniciativa propia.

## Paridad Web, iOS y Android —12 de diciembre de2026

Por autorización expresa del propietario, las funciones activas de EduMoney Web deben tener un equivalente funcional en iOS y Android y reutilizar datos, esquemas y lógica financiera. Una nueva función no se considera entregada en todas las plataformas por tener un botón, un archivo vacío o una compilación solo Web. Revisar variantes .web/.native y documentar comprobaciones reales y límites del sistema operativo. No cambiar fórmulas, reactivar Planillas, añadir compras ni conceder permisos administrativos para simular paridad. Los permisos del sistema, biometría y credenciales privadas se configuran por dispositivo y no se incluyen en sincronización.
La recepción automática nativa debe respetar las superficies editables y comprobar su cancelación también dentro de la transacción de restauración. Conservar el veto transaccional, validación del esquema, integridad financiera y revisión explícita de conflictos. El acceso local por biometría o contraseña previamente verificada no concede una sesión de servidor ni permisos de propietario.
