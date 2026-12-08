# Coordinación de ingresos preferenciales2026:10% y15%

Estado interno, no publicado. Producción215 conserva artefacto verificado. Falta conectar entrevista, fuente y liquidación anual; no detener objetivo ni pedir autorización adicional.

## Hallazgo oficial y corrección de nomenclatura

Fuente Código vigentePR, revisión impresa28 mayo2026, SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf

1032.01 define categorías preferenciales, sin limitarse a capital.1033.20 establece asignación de deducciones1033.15 con total preferencial>=20,000USD.1081.02(d1C/E/F) tasa10% post2018 y elección/retención documentadas. Se mantiene comprobación institucional de fuentePR y elegibilidad; no toda distribución tiene10%.

Instrucciones oficiales2025, usadas solo para comprobar mecanismo, sin trasladar líneas a2026:
https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf
SHA2569afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69.
AnejoF ParteI ColumnaG declara rendimientosPR IRA al10%; su texto dice expresamente que retención se acredita contra responsabilidad contributiva. A2 requiereAGI que incluye preferenciales, prorrateo por categorías y comparación normal/preferencial menor. Su línea17 en2025 compara14 y16(d); no son números de líneas2026.

Por tanto se renombró el helper aún no publicado de ira-final-tax a ira-pr-source-election, tipos y campos a retención preferencial. No se implementó previamente una exclusión de crédito a usuarios: el helper nunca estuvo integrado ni publicado. La distinción correcta es retención de categoría preferencial frente a penalidad, sin inferir que no pueda acreditarse en liquidación. No usar por analogía el crédito de exceso de interés bancario1023.04; aquí hay evidencia específica del propio régimen IRA en instruccionesF.

## Desarrollo

compareReviewedPreferentialRates2026 agrupa categorías por tasa revisada10/15, calcula el umbral sobre total preferencial, prorratea deducciones por cada grupo, conserva exenciones ordinarias y compara normal contra componente ordinario+tasas preferenciales. Conserva CBA independiente y verificada, no declara una exenciónIRA. No omite ingresos deAGI ni altera libros. No admite tasas libres ni créditos extranjeros sin coordinación.

compareCapitalPreference2026 conserva su interfaz, tasa15 y claves pendientes anteriores delegando al mismo cálculo. Así no hay dos motores incompatibles de1033.20. Se agrega byRate para integración futura. Guarda de porcentajes oficiales fraccionarios se conserva: sin inventar redondeos2026. Versiones históricas/documentos2025 no se convierten en formularios2026.

La retención preferencial efectivamente pagada debe acreditarse exactamente una vez aun si comparación normal resulta menor; NO crear un segundo pago ni fijar responsabilidad igual al10% retenido. Entrevista debe reutilizarordinaryIraWithdrawals con modalidad/revisión anidada, no nueva sección financiera. Integración debe validar fuente completa y movimientos/ajustes compartidos con los otros tratamientos.

## Pruebas

22 ejecuciones:7 del cálculo compartido(incluye mezcla10/15, umbral agregado, agrupación, comparación normal menor, CBA conservada, tasa libre rechazada y redondeo pendiente),15 regresiones de capital. Todas aprobaron.24 ejecuciones adicionales del validador tras renombrar campos antes de cualquier persistencia; aprobaron. Sumadas a24 anteriores:70 casos de código.8 contrastes de reglas/arquitectura acumulados:78/100 en el bloque. TypeScript yESLint dirigidos finales ydiffcheck aprobaron. Sin CI ni suite general. Sin nuevas pruebas de usuarios reales/dispositivos. No se repitieron otras suites.

## Próximo bloque sustantivo: conexión anual

Conectar evidencia a vista contributiva(AGI conservado), asignación de tasa, preparación, retenciones y entrevista; probar creación/edición/duplicados/cambio de modalidad, respaldos y balances. Es desarrollo interno, no bloqueo externo. Inspeccionar fuentes/arquitectura actuales y los helpers primero. Cuando se empaquete, asignarIDs disponibles67100+, registrar módulos existentes, base215, cap8/guard32, artefacto obligatorio tras pack yHTTPproducción antes de declarar publicado. No publicar este refactor aislado como si IRA anual ya estuviera activada. Pendientes restantes y fuentes finales externas conservados en ledger.
