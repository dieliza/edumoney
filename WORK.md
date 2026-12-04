
## 2026-12-03 · Revisión contributiva conectada (continuación autorizada)

Se completó y subió `6b67b6e` (coordinación de remuneración IRA de negocios, pérdida principal ordinaria entre cónyuges, pensiones y liquidación por titular). Se continúa de forma autónoma con fuente IRA anual, certificación de institución que reemplaza transferencias, guardado atómico con huella, entrevista existente y PDF con fuente vigente. No se mueve dinero ni se crean otra base/planilla federal. Ver `docs/tax/2026/REVIEWED_INTEGRATION.md` para cobertura, limitaciones y contador. Las pruebas seleccionadas de integración/regresión/componentes ejecutaron 86 casos aprobados; no equivalen a navegador autenticado ni equipo físico. TypeScript y lint dirigido requeridos; publicación y entrega se registran solo tras su resultado.

## 2026-12-03 · Fuentes anuales y casos combinados

Se continúa tras publicar v184. Se completan vista contributiva de nómina/encasillado 11 sin modificar el libro, certificados anuales con pagos existentes agrupados, remuneración IRA conjunta respaldada por titular y negocios con pensiones en CO/separada. 89 ejecuciones Vitest aprobadas, TypeScript y lint dirigido. El bloque usa un máximo conservador de 100, incluido un manifiesto de empaquetado desactualizado corregido antes de mutar el Site. Ver `ANNUAL_SOURCE_RECONCILIATION.md`.

## 2026-12-04 · Pérdidas corrientes con negocios secundarios

Se continúa la autorización sin solicitar otra etapa. Se amplía CO a compensaciones corrientes con resultado único, preservando principal/secundario y rechazando repartos ambiguos o arrastres anteriores sin validación. 84 ejecuciones Vitest aprobadas, TypeScript/lint dirigidos y artefacto comprobados; publicación se registra solo tras confirmar el despliegue. Ver `CURRENT_SPOUSE_BUSINESSES.md` y evidencia del bloque, máximo 100.

## 2026-12-04 · Arrastres ordinarios por año

Se integra el historial 2021–2025 en el control existente de pérdidas, con una sola base/capacidad derivada del negocio, evidencia vigente por renglón y remanentes por año. Se mantienen compatibilidad del registro único, titularidad, límites de CO y separación de alivios 2020. 80 ejecuciones Vitest aprobadas (repeticiones incluidas), TypeScript/lint dirigidos. El bloque conserva un máximo de 100 y registra empaquetados/artefacto/HTTP. Fuente y límites: `PRIOR_LOSS_SERIES.md`; publicación se confirma únicamente tras el despliegue.

## 2026-12-04 · Remanente principal COVID de 2020

Se continúa sin otra aprobación de etapa. Se verifica DA 21-09 y se integra el caso documentado sin pérdidas anteriores pendientes en la entrevista/PDF existentes. 64 ejecuciones Vitest, TypeScript y lint dirigido aprobados. Una omisión del manifiesto de publicación fue detectada, corregida y comprobada antes de publicar v188. Paquete final: 3 comprobaciones obligatorias, 7 casos motor/PDF; entrega HTTP comprobada. Contador conservador 90/100, incluyendo fallo y repeticiones. No navegador autenticado ni dispositivos físicos. Ver evidencia pr-2026-covid.

## 2026-12-04 · Aviso de consulta profesional para pérdidas históricas COVID

Por instrucción del propietario se deja de ampliar esta excepción histórica y se priorizan funciones comunes y preparación comercial. v189 añade únicamente orientación condicional al revisar el origen 2020 y al intentar un caso histórico sin la evidencia necesaria: consultar un contable o CPA con licencia vigente en Puerto Rico. No se atribuye una licencia profesional a Hacienda. No cambia el motor, balances, historial ni añade otra sección o botón. TypeScript/lint dirigidos y 3 comprobaciones obligatorias del artefacto aprobados; publicación y hashes comprobados. Bloque de texto: 5 escenarios conservadores, máximo 100. No navegador autenticado ni equipos físicos. Evidencia: docs/stages/evidence/pr-2026-covid-advice.

## 2026-12-04 · Continuación autónoma y estabilidad para lanzamiento

Se atiende instrucción de continuar sin aprobación por etapa. Se revisan CSV, conciliación, PDF/Excel, comercio simulado, recuperación, efectivo y sincronización con datos ficticios: 64 ejecuciones Vitest aprobadas, repeticiones incluidas. Se corrige espera indefinida de solicitudes propias de protección de cuenta, administración y compra/restauración con plazo de 15 segundos que incluye cuerpo, aborto y error recuperable, sin reintentos automáticos. Motor financiero, cuentas y servidor preservados. TypeScript/lint dirigidos aprobados. v190 publicada y comprobada por artefacto, red y hashes; contador conservador 88/100. Supabase reconsultado: protección de contraseñas filtradas aún desactivada, sin herramienta Auth para cambiarla. No se vuelve a pedir autorización; datos legales aplazados y pruebas físicas/cuenta designada siguen siendo límites reales, no excusa para omitir mejoras independientes. Evidencia: docs/stages/evidence/launch-network-stability.

## 2026-12-04 · Continuidad comercial sin nueva aprobación

Se continúa tras v190 con regreso de Stripe verificado por servidor y restauración/webhooks de pago y reembolso independientes de pausar nuevas ventas. Se conserva autenticación/propietario, precios de pago único, idempotencia y cuenta Stripe autorizada; no se crean cargos, claves ni planes reales. v191 publicada/comprobada, 35 ejecuciones Vitest (33 aprobadas, dos defectos iniciales de fixtures corregidos), TypeScript y lint dirigidos, artefacto y HTTP aprobados. Contador conservador 44/100. Pendientes conocidos ordenados en docs/launch/WORK_QUEUE.md. Se continúa con comprobación de peso y caché PWA; no se vuelve a pedir orden por etapa.

## 2026-12-04 · PWA más ligera y navegación recuperable, continuación de v191

Se identificaron 32 scripts antiguos en precarga y se redujo el contenido único sin comprimir de 42,008,290 a 18,154,820 bytes, manteniendo URL históricas, grafo actual completo, caché anterior y fallback de pestañas antiguas. Navegación GET incluye plazo de diez segundos con cuerpo, fallback al shell existente ante red/5xx y conservación de 4xx; sin tocar API/cuentas privadas, IndexedDB, módulos funcionales, push o activación manual. Ocho pruebas unitarias y tres del artefacto PWA aprobadas; TypeScript/lint dirigidos finales limpios y comprobación obligatoria de tres escenarios aprobada. v192 publicada y hashes de 36 recursos coincidentes. Contador 18, combinado 62 con comercio, sin suite general. No medición de latencia ni prueba física atribuida. Falta de disco resuelta para empaquetar usando /dev/shm con permiso acotado; archivo temporal borrado tras guardar la versión. Registro único de límites: docs/launch/WORK_QUEUE.md.
