# Puntos hipotecarios y reclamantes no deudores — PR 2026

3 de diciembre de 2026, continuación de 824b970 en feat/pr-2026-tax-completion. Candidatos para la planilla de Puerto Rico; no se prepara planilla federal, se activan reglas ni se modifica la Web v182.

## Fuentes y alcance

- Código preservado de Hacienda, revisión impresa 28-may-2026: 1033.15(a)(1)(A),(C),(D),(F),(G), pp. 170–173. Se conserva el límite hipotecario existente y sus excepciones; no se importan reglas federales nuevas.
- Instrucciones oficiales 2025, revisión 1-abr-2026, p. 25: puntos pagados por el deudor para adquirir la residencia principal, desglosados en 480.7A/equivalente y evidencia del pago; los financiados se prorratean durante el préstamo. https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . Se usan como contraste interpretativo, no como formulario final 2026.
- CC RI 18-01, 30-ene-2018, recuperada de Hacienda: https://hacienda.pr.gov/publicaciones/carta-circular-de-rentas-internas-num-18-01-cc-ri-18-01 . Evidencia de propiedad/riesgo de ejecución, pagos directos de todo el año con identidad del préstamo, no reclamación del deudor/codeudor y declaración jurada. Se contrasta con el Código preservado y las instrucciones 2025; NO se implementa el procedimiento histórico de envío por correo electrónico de esa circular. La ruta oficial de radicación/documentos 2026 requiere verificación final aparte.

La búsqueda también mostró un documento 2026 con 480.7A y campos pagados/financiados. La herramienta no pudo abrir directamente ese PDF: no se importaron reglas numéricas ni casillas del resultado de búsqueda. Evidencia de fuentes: docs/stages/evidence/pr-2026-mortgage-extras/sources.json.

## Implementado

pr-2026-mortgage-extras.ts revisa evidencia y asignaciones exactas; se integra en la hoja Anejo A existente, preparación controlada y modalidades de casados. No crea gastos ni movimientos, no guarda nuevas imágenes ni envía datos financieros personales a investigación externa.

### Puntos

Se separan explícitamente del interés ya reclamado. Los puntos pagados elegibles se agregan UNA vez antes de aplicar el límite hipotecario. Interés más puntos no puede superar el pago financiero existente que los respalda. Se requiere revisar adquisición de residencia principal por el deudor, desglose informativo y cheque cancelado/sustituto; no se presume con una etiqueta del lector.

Los financiados no se deducen completos. La ruta implementada admite únicamente calendarios mensuales iguales ya revisados del prestamista, inicio en el primer día del mes, plazo documentado y ausencia revisada de eventos especiales. Calcula los meses de 2026 dentro del plazo y aplica la proporción exacta; no declara ese método una convención universal de Hacienda para todo préstamo. Meses parciales, método desconocido, refinanciación/pago anticipado o calendario no revisado quedan pendientes.

Se revisan deducciones previas contra el calendario: no pueden superar la porción de años anteriores ni el total original. No se acelera hacia 2026 la porción no deducida antes. Se conservan fracciones de centavo; el núcleo se detiene si aún hace falta redondeo oficial. Límites y períodos no se convierten en importes contributivos editables por el usuario.

### No deudores/codeudores

Se exige revisión expresa de préstamo residencial cualificado totalmente garantizado, propietario legal o riesgo de ejecución, totalidad de pagos anuales directos con identidad del préstamo y ausencia de reclamación del deudor/codeudor. Se vinculan evidencias actuales/versionadas de propiedad/riesgo, pagos y declaraciones juradas, incluida revisión de contenido bajo 1033.15(a)(1)(G).

No se extraen ni publican nombres, números de Seguro Social o cuentas en los resultados del candidato: estos usan referencias locales de documentos. No se radica declaración jurada ni se envía correo a Hacienda. Las pruebas usan documentos ficticios.

En separada, el reclamante del inmueble debe coincidir con el no deudor revisado; no basta con que otro integrante del matrimonio sea elegible. Siguen aplicándose selección/cesión de residencia, AGI y edad propios. En CO se exige identidad dentro de los dos declarantes. No se combina la ruta de puntos del deudor original con la del no deudor como si fueran equivalentes.

### Duplicados y trazabilidad

Se bloquea repetir la asignación especial de un préstamo o reutilizar su comprobante entre distintos préstamos y deducciones. La evidencia adicional se incorpora a los controles de documentos existentes; no se acepta un estado hipotecario como sustituto de la declaración de no reclamación. Versiones antiguas, evidencia eliminada/sustituida, historia desconocida y mezcla no revisada de deudores/no deudores en un inmueble quedan pendientes.

Versiones candidatas: PR-INDIVIDUAL-2026-personal-A.2, PR-2026-separate-mortgage.2 y PR-2026-married.3. No se modifica aprobación en el servidor.

## Ejemplos comprobados

- Interés $8,000 + puntos pagados elegibles $2,000: base hipotecaria $10,000 antes del límite. Con AGI $50,000 y exención $3,500: base neta $36,500, contribución regular candidata $2,730 × 92% = $2,511.60. No se crea otro gasto por $2,000 ni se confunde esa deducción con ahorro contributivo equivalente.
- Puntos financiados $6,000, calendario de 360 meses iniciado 1-ene-2024: doce meses en 2026 generan $200 antes del límite hipotecario; no $6,000. No se trasladan automáticamente deducciones omitidas de 2024/2025.
- No deudor con pagos/evidencia completos: el interés elegible pasa por los mismos límites hipotecarios; la condición de no deudor no crea un límite adicional ni evita el consentimiento de viviendas cuando aplica.

## Verificación

90 ejecuciones Vitest, todas aprobadas: 83 iniciales (26 nuevas, 19 de Anejo A, 32 de hipoteca separada y seis de 482 2025), cinco dirigidas (tres nuevas y dos repeticiones), dos de reutilización de evidencia. Son 88 casos distintos: 31 nuevos y 57 regresiones.

Se reserva un total conservador de 96 escenarios incluyendo recuperaciones/comprobaciones de fuentes, fallos de herramientas previos a ejecución y revisión de aislamiento; no se ejecutó suite general ni CI. TypeScript y lint dirigido requeridos; estado final en execution.json. Lint general conserva deuda previa. No se hicieron pruebas autenticadas de navegador ni dispositivos físicos ni se publicaron cálculos nuevos.

## Pendientes

Calendarios no mensuales/fechas parciales, refinanciaciones o cancelación anticipada, otros préstamos/cooperativas y certificados combinados que requieren asignación específica; combinaciones complejas de reclamantes/deudores. Siguen pendientes negocios y otros casos de CO/separada, créditos/retenciones/pagos finales, documentación/mapeos 2026, contraste independiente con resultados oficiales/SURI y aprobación exclusiva del propietario antes de cálculos reales. Este avance no completa toda la planilla ni certifica la radicación.

La investigación mensual, diseño, balances, transferencias, login, lector, servidor y datos de usuarios permanecen intactos.
