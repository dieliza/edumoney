# PWA: precarga y recuperación de navegación

Continuación autónoma tras publicar v191, con autorización de avanzar entre etapas. No se amplían casos contributivos ni se modifican balances, temas o componentes funcionales.

## Resultado medido en el artefacto

La lista de instalación precargaba 32 módulos Expo históricos no referenciados por el grafo actual. Se retiran únicamente de la precarga: los archivos y todas las URL del servidor se conservan. Los 34 scripts del grafo actual, incluidos módulos de carga diferida, continúan precargados. Se conservan fuentes, imágenes y los demás recursos no Expo.

- Recursos precargados: 119 → 87.
- Tamaño de contenido único sin comprimir: 42,008,290 → 18,154,820 bytes; reducción de 23,853,470 bytes.
- 1,542 fábricas de módulos de la aplicación sin cambios. No se cambia el servidor comercial o de autenticación.

Estas cifras son contenido sin comprimir, no una medición de latencia, batería, transferencia real por la red ni espacio exacto de Safari.

## Seguridad y continuidad

Se conserva una caché anterior y se añade lectura de esa caché para módulos Expo históricos solicitados por pestañas que ya estaban abiertas. No se precargan otra vez todos los scripts antiguos. No se borran claves, IndexedDB, registros, recibos o respaldos. Las versiones históricas siguen disponibles por sus URL.

La navegación GET usa un plazo de 10 segundos que incluye el cuerpo HTML y aborta la espera. Ante error de red o 5xx usa el index.html ya existente en la caché. No añade otra pantalla ni duplica el dashboard. Respuestas explícitas 4xx, incluidos rechazos de acceso, se conservan. Las rutas /account/, las API, las peticiones ajenas y las mutaciones no se interceptan ni guardan por esta optimización.

Se conservan push, apertura de notificaciones, activación manual EDUMONEY_ACTIVATE_UPDATE y limpieza exclusiva de cachés antiguas del shell. No hay skipWaiting automático ni recarga forzada de formularios.

## Verificación

Ocho casos del service worker: lista/install, módulo actual y antiguo, red si falta la caché, exclusión privada, 5xx/403, red detenida, cuerpo detenido/limpieza del temporizador y activación/push. TypeScript requirió corregir firmas de mocks, sin fallos funcionales. Comprobación obligatoria del artefacto después de empaquetar: tres escenarios aprobados. Tres comprobaciones de la PWA empaquetada previstas/registradas en execution.json. No navegador autenticado, equipos físicos ni medición de velocidad real. El total combinado con la etapa comercial anterior permanece por debajo de 100 casos, incluidas repeticiones.

Publicación final comprobada: v192, aplicación b8a35f3 y Site 057423e. Las tres comprobaciones de PWA empaquetada aprobaron. 36 recursos entregados coinciden por SHA-256 y el HTML/service worker revalidan. TypeScript y lint dirigidos finales sin errores ni advertencias; las declaraciones redundantes del fixture fueron retiradas sin cambiar el script publicado. Contador propio: 18/100; combinado con comercio: 62/100. No se reutiliza ese contador para superar el límite de pruebas. El paquete temporal se escribió en memoria por falta de espacio local y se borró solo después de guardarse en Sites.
