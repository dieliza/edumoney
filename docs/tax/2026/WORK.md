# Preparación contributiva PR 2026: ejecución ordenada

Estado al 3 de diciembre de 2026. Rama feat/pr-2026-tax-completion, base 927f7ce / Web v180. Alcance: preparación de individuos, incluidos asalariados y actividades de servicios/comercio; no se afirma cubrir declaraciones corporativas, otros estados, radicación electrónica ni certificación de Hacienda.

## Orden y dependencias

1. Fuentes y vigencia: inventario realizado; hay evidencia de informativas 2026 y del Código. El documento del Código tiene revisión impresa del 28 de mayo de 2026 aunque su URL contiene 28.08.2026. Barrido de enmiendas posteriores y documentos finales de 2026 sigue pendiente. No se equipara una convocatoria para desarrolladores con una certificación de EduMoney.
2. Reglas y aritmética: núcleo candidato separado, con tabla regular, ajuste gradual y su límite, factor 92/95, CBA sobre base separada, elección opcional de servicios, exenciones, gastos médicos e IRA PR. Las operaciones porcentuales mantienen fracciones exactas de centavos. No se elige una política de redondeo de SURI sin evidencia. No se modifica el evaluador de 2025.
3. Anejos y elegibilidad: completar reglas específicas y conciliación de A/A1, B/B2, C, CT, H/IE, J–N y O/P/X y otros aplicables. Los B/K/M/CT parciales existentes siguen disponibles para 2025; no se presentan como anejos completos de 2026. Ni los totales del libro ni una transferencia se convierten por sí solos en ingreso bruto o deducción.
4. Redondeo e integración: requiere casos/especificaciones oficiales del ciclo 2026. Los resultados candidatos no representan la liquidación final ni una suma de líneas oficiales.
5. Formularios: verificar edición, hash y mapeo de 482 y anejos de 2026. La búsqueda del repositorio oficial enlazado desde Individuos muestra 482 2025; no se verificó un paquete 482/CT de 2026. No se afirma que no pueda existir documentación fuera de ese repositorio.
6. Validación integral: expedientes ficticios, descargas, persistencia, casos por perfil y comparación independiente. Ninguna aprobación del usuario reemplaza la comprobación técnica. Recorridos autenticados requieren una cuenta vacía designada; no usar cuentas reales.
7. Aprobación y activación: la aprobación del propietario sigue siendo necesaria antes de usar reglas nuevas en cálculos reales. Los candidatos no están conectados a balances, cierre anual real, PDF oficiales ni transferencias. No se solicita aprobar un motor incompleto.

## Cambios concretos

- src/modules/planilla/pr-2026-candidate.ts conserva fuentes, versión y valores candidatos; pr-core-candidate.ts implementa el núcleo de laboratorio. Los resultados tienen productionEnabled:false, filingReady:false y finalAmountCents:null. El simulador no se importa en la aplicación Web.
- pr-2026-readiness.ts conserva los requisitos pendientes y la secuencia de dependencias. La pantalla actual explica el año contributivo 2026 / ciclo habitual 2027 y muestra fuentes del año seleccionado, sin páginas ni botones nuevos.
- web-server/tax-rules.mjs descubre enlaces en español y prioriza el año solicitado. PR 2026 consulta también el Código, el repositorio, las informativas y la referencia del IRS enlazada por la legislación de IRA. No se investigan otras jurisdicciones por anticipado.
- Los PDF oficiales se registran como evidencia binaria con SHA-256, tamaño y requiresTextReview:true; text permanece vacío. El servidor no interpreta el PDF ni convierte su mero registro en una regla aprobada. Límites de lectura acotados: 12 MiB PDF y 1.5 MB HTML; no son cuotas de uso del lector ni cambian sus permisos.
- Se conservan el ritmo mensual, historial, aprobación del propietario existente, revalidación de fuentes y rechazo de datos financieros en solicitudes de investigación. No se agregaron administradores ni se cambiaron datos de usuarios.

## Cobertura del núcleo candidato

| Componente | Fuente | Implementación / límite |
|---|---|---|
| Tabla regular | Código 1021.01(a)(3), pp. 34–35 | 0/7/14/25/33, umbrales y bases expresos; candidato |
| Ajuste gradual | 1021.01(b)(4),(5)(E) | 5% del exceso de 500,000; límite 8,895 + 33% de exención personal/dependientes; veterano separado |
| Factor de contribución | 1021.01(c) | 92% hasta 100,000 de ingreso bruto pertinente, 95% sobre ese umbral; bruto distinto del neto tributable |
| CBA | 1021.02 | Tasa de banda sobre base CBA verificada por separado; comparación neta, excepción salarial/pensión solo afirmativa; no suma ambas contribuciones |
| Opcional servicios | 1021.06 | Tasa sobre bruto completo; exige 80% y condiciones de retención/estimadas y pago oportuno; no resta gastos |
| Exenciones | 1033.18 | Individual/conjunta, dependiente total/compartido y veterano; elegibilidad no se infiere de conteos |
| Médicos | 1033.15(a)(4) | Exceso elegible no reembolsado sobre 6% de AGI; sin redondeo supuesto |
| IRA PR | 1033.15(a)(7)(H) + IRS Notice 2025-67 | Base candidata 7,500, ingreso elegible y aportación agregada; no importa catch-up federal ni deducción Roth automáticamente; edad 75 y cuentas no deducibles se distinguen |
| CT 2026 | Parámetros inflacionarios no verificados | Sin cálculo 2026, sin copiar tabla CT 2025 |
| Saldo y radicación | Anejos, créditos, pagos y especificación final | Pendientes; el núcleo no genera saldo final ni radica |

## Verificación ejecutada

- 61 casos iniciales: aritmética candidata, aislamiento, evidencia PDF, permisos, caché mensual, comportamiento de fuentes no disponibles y reglas CT existentes.
- 11 regresiones: cálculo 482 2025 y cinco expedientes anuales ficticios.
- 1 caso de caché repetido después de incluir la referencia IRS para PR; 1 caso IRA repetido para distinguir explícitamente el tipo de cuenta.
- 1 comprobación de recuperación real de cuatro fuentes oficiales mediante el mismo recolector del servidor, desde el entorno de desarrollo: Código PDF, repositorio, informativas e IRS. Todas recuperadas; SHA del Código coincide con el archivo descargado. Esta comprobación no activa registros de investigación en producción ni envía información financiera.
- Total hasta aquí: 75 escenarios, sin suites generales ni CI disparado. TypeScript y ESLint deben quedar aprobados antes de la publicación; comprobación final del artefacto se agrega al registro de entrega. No se hizo prueba en navegador ni dispositivo físico.

## Bloqueos reales

No hay base para anunciar preparación completa 2026: faltan verificación de material final, anejos y casos especiales, equivalencia oficial de precisión/redondeo, mapeo y validación integral. Se consultó al propietario si dispone del paquete técnico 2026 de Hacienda, sin pedir credenciales. Mientras falte, se conservan las capacidades de recopilación/expediente y se distingue el trabajo candidato de un cálculo aprobado.

## Avance posterior: hojas de anejos y conexión controlada

Se añadieron hojas de trabajo 2026 de solo lectura para actividades, conciliación de informativas, deducciones/exenciones e integración con el núcleo candidato. Ver `ANNEX_WORKPAPERS.md` para cobertura, pruebas y pendientes separados por anejo. Esto no completa los anejos oficiales ni activa nuevas reglas en producción. La Web publicada permanece sin cambios; no confundir esta entrega de código con una actualización ya visible al usuario.

## Avance posterior: reglas de negocios y aplicación de créditos/pagos

Se implementaron candidatos e integración de inventario de reventa, depreciación ordinaria de clases admitidas y elecciones delimitadas, pérdidas corrientes/anteriores en casos acotados, crédito extranjero regular y aplicación de créditos/pagos revisados con conciliación de retenciones. Ver `BUSINESS_RULES_PROGRESS.md` para fuentes, alcance y 99 ejecuciones aprobadas de este nuevo bloque (incluidas repeticiones). No se declara cobertura total ni se activan reglas nuevas en la Web.

## Avance posterior: H/IE y créditos CBA individuales

Se conectaron pensiones periódicas cualificadas por persona con salarios/negocios, crédito extranjero alterno independiente del regular y uso revisado de crédito CBA de años anteriores. Ver `PENSIONS_CBA_PROGRESS.md` para fuentes, ejemplos, alcance y pendientes. En este nuevo bloque, 85 casos distintos obtuvieron aprobación en 99 ejecuciones contando repeticiones; un esperado inicial se corrigió y no quedan fallos pendientes. Sin cambios de producción ni activación de reglas.

## Avance posterior: deducciones personales ordinarias del Anejo A

Se añadieron intereses de vivienda, donativos en efectivo e intereses estudiantiles con pagos/comprobantes versionados y conciliación de AGI. Se bloquearon el uso doble como gasto de negocio, deducción genérica o crédito contributivo. Ver `PERSONAL_A_PROGRESS.md` para fuentes, alcance y pendientes. Este nuevo bloque ejecutó 100 casos contando repeticiones, todos aprobados (94 distintos). Sin publicación ni activación de reglas.

## Avance posterior: ahorro educativo y varios aportantes

Se implementaron candidatos de aportación educativa/Mi Futuro con límite compartido por beneficiario, orden institucional certificado, relaciones/edad, transferencias existentes, separación de aportantes externos y protección contra deducción salarial previa. Ver `EDUCATION_PROGRESS.md`. En este bloque se ejecutaron 100 casos, todos aprobados (25 nuevos y 75 regresiones). Sin cambios de producción, acceso a cuentas ajenas ni activación de reglas.

## Cierre integrado y entrega documental

Se completaron candidatos de principal estudiantil y siniestros ordinarios, conciliación principal/intereses y protección contra reutilización. Se entrega el expediente 2026 en la Web y los dos PDF existentes sin activar reglas numéricas candidatas. Ver `FINALIZATION.md` y `docs/stages/evidence/pr-2026-dossier/`.

## IRA conjunta y conciliación entre anejos

Ruta candidata de dos cónyuges, límite individual/ingreso agregado y reparto revisado cuando limita el ingreso. Se bloqueó reutilización de comprobantes entre deducciones, manteniendo principal/intereses conciliados. Ver `IRA_JOINT_PROGRESS.md`: 99 ejecuciones Vitest y una comprobación de fuente oficial, sin publicación ni activación.

## Coordinación patronal/IRA para Puerto Rico

Se implementó la revisión documentada de planes PR-only/duales, límite propio del participante, catch-up separado y conexión con IRA conjunta sin descontar nómina dos veces. Se preservó el alcance exclusivamente PR y se añadieron controles de comprobantes. Ver `EMPLOYER_IRA_PROGRESS.md`: 93 casos distintos aprobados en 94 ejecuciones, 97 escenarios conservadores. Código candidato, sin publicación ni activación.

## CO y planillas separadas — alcance ordinario

Se implementaron asignación documentada y cálculo candidato para salarios/intereses ordinarios, deducciones compartidas e individuales, IRA propia en separada y límites por cónyuge. Ver `MARRIED_PROGRESS.md` para 95 casos distintos aprobados, 97 ejecuciones y 100 escenarios conservadores. Hipoteca separada y otros casos especiales siguen pendientes. Sin publicación ni activación de reglas.

## Hipotecas separadas — selección, cesión y límites propios

Se completó la ruta ordinaria de una/dos residencias en planillas separadas, consentimiento escrito versionado, elegibilidad del reclamante e historia/edad propias. Se eliminaron el reparto hipotecario automático y el uso del límite conjunto para esta ruta. `SEPARATE_MORTGAGE_PROGRESS.md` delimita puntos, no deudores y otros casos pendientes. 92 ejecuciones aprobadas, 91 casos distintos y 95 escenarios conservadores. Código candidato, sin publicación.

## Puntos y no deudores hipotecarios

Se implementaron revisión de puntos pagados y prorrateo mensual documentado de financiados; revisión de no deudores con evidencia, identidad del reclamante y declaración jurada. Se conectan con Anejo A y modalidades existentes, bloqueando comprobantes duplicados. Ver `MORTGAGE_EXTRAS_PROGRESS.md`: 90 ejecuciones aprobadas y 88 casos distintos. Sin activación ni publicación.

## Eventos hipotecarios y períodos parciales

Se implementó la revisión de interés ordinario en refinanciación/cancelación, con conciliación recíproca de préstamos, integración CO/separada y bloqueo de aceleración de puntos no verificada. Períodos parciales conservan evidencia, sin deducción automática. Ver `MORTGAGE_EVENTS_PROGRESS.md`: 85 ejecuciones aprobadas y 82 casos distintos, sin publicación.

## Verificación normativa de puntos para activación

Revisión sin cambios de cálculo: se confirmó 480.7A 2026 por descarga/examen visual y se distinguió el Reglamento 6091 informativo de una regla de deducción. No se verificó fórmula de meses parciales ni aceleración de puntos; ambas permanecen pendientes. Ver `MORTGAGE_RULE_VERIFICATION.md`, matriz de evidencia y consulta técnica redactada pero no enviada. No se activó producción.

## Negocios por cónyuge (posterior a cde7e72)

Se conectó la atribución versionada de negocios individuales K/M a CO/separada, reutilizando inventario, depreciación y pérdidas por persona. Se conserva conciliación completa antes de dividir, bruto distinto de AGI y CBA individual. Ver `MARRIED_BUSINESS_PROGRESS.md`: 98 ejecuciones, 74 casos distintos finalmente aprobados. Sin publicación ni activación; remuneración IRA propia, actividades especiales y pendientes hipotecarios siguen delimitados.

## Comprobación de negocios matrimoniales

Se contrastaron nuevamente Código e instrucciones oficiales por HTTPS y 12 referencias manuales ajenas a las constantes del motor; 86 casos aprobados con regresiones. Se encontró la coordinación pendiente bajo 1033.01(b)(1) y se bloquearon los resultados matrimoniales con pérdidas no resueltas. Ver `MARRIED_VALIDATION.md`; no equivale a validación integral ni activación/publicación.

## Activación autorizada y acotada de estimación salarial

El propietario autorizó corregir y activar. Se conectó el núcleo comprobado al cierre y PDF existentes para salarios ordinarios individuales de 2026, antes de créditos. No se activan los negocios matrimoniales con pérdidas ni todos los anejos. Ver `SALARY_ACTIVATION.md` y evidencia de publicación. No hay cambios de saldos, transferencias ni registros de usuarios.

## Continuación autorizada sin confirmaciones por etapa

Se implementó coordinación de pérdidas corrientes para CO con dos principales únicos, tratamiento propio de pérdidas en separada, remuneración IRA revisada de profesiones/ocupaciones, pensiones ordinarias por titular y liquidación CO/separada con evidencia versionada. Ver `COORDINATION_COMPLETION.md` y `COMPLETION_LEDGER.md`. No se declara que esos módulos estén publicados por estar terminados en fuente. Continúa la integración de producto sin pedir una nueva orden.
