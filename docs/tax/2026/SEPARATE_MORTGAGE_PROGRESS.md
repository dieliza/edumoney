# Hipotecas en planillas separadas — 2026, alcance ordinario

3 de diciembre de 2026. Continuación de 40a313c, rama feat/pr-2026-tax-completion. Código candidato para la planilla de Puerto Rico, sin activar reglas reales ni modificar la Web v182. No se desarrolla preparación federal.

## Fuentes y distinción necesaria

- Código publicado por Hacienda, 1033.15(a)(1)(A),(C),(D),(E), pp. 170–172, y 1061.01(b)(2)(B), p. 349. Se utiliza la compilación preservada de revisión impresa 28-may-2026, SHA-256 2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf .
- Instrucciones oficiales 2025, revisión impresa 1-abr-2026, páginas 24–25, consultadas directamente y descargadas nuevamente: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . SHA y uso registrado en docs/stages/evidence/pr-2026-separate-mortgage/source.json. La metadata antigua del PDF menciona 2023, pero la portada, año y revisión impresos son 2025/1-abr-2026; no se dedujo el año de esa metadata.

El Código exceptúa la selección de vivienda del reparto ordinario de deducciones de planillas separadas. La guía aclara que una residencia la reclama un solo cónyuge; dos residencias pueden asignarse una a cada cónyuge, o ambas a uno si existe cesión escrita. No se trasladan coordenadas ni formularios de 2025 a 2026. Continúan pendientes vigencia completa, documentación final y aprobación antes de cálculos reales.

## Implementación

pr-2026-separate-mortgage.ts revisa el conjunto de residencias y reclamantes antes de calcular las hipotecas de cada columna. Reutiliza la validación de pagos y el motor de intereses hipotecarios existente, con edad e historia de ingreso del reclamante individual.

- Una residencia se asigna una sola vez a un cónyuge. Se rechaza la doble reclamación del mismo inmueble/pago.
- El hogar tiene como máximo una residencia principal y una segunda cualificada. Las distintas hipotecas del mismo inmueble comparten el límite del reclamante, sin multiplicarlo por préstamo.
- Ambas residencias en una columna requieren consentimiento escrito actual, versionado, con revisión de firmas de ambos y del año contributivo. No se convierte una selección en prueba de consentimiento; tampoco se utiliza el comprobante de intereses como si fuera la cesión.
- Se revisa explícitamente que el cónyuge que reclama sea deudor ordinario elegible de los préstamos seleccionados. La elegibilidad genérica de una pareja no se utiliza como prueba del reclamante individual.
- La deducción individual reutiliza $35,000 y 30% del mayor AGI modificado propio de 2023–2026, salvo la excepción legal de edad 65 del propio reclamante. La edad del otro cónyuge no elimina el límite. Los límites no son editables por el usuario.
- El AGI corriente propio debe conciliar con el ingreso ya distribuido en la planilla separada. Se exige la historia aplicable, sin sustituir datos faltantes por cero ni reutilizar AGI conjunto.
- Pagos/comprobantes eliminados, sustituidos, duplicados, versiones antiguas, monto de interés mayor al pago o identidad ambigua bloquean la deducción. Un certificado anual repetido entre reclamaciones queda pendiente de conciliación específica, evitando duplicar su total.

En pr-2026-married.ts las hipotecas separadas se retiran de la hoja conjunta de deducciones y se calculan una sola vez como mortgageDeduction de cada columna. Las demás deducciones compartidas permanecen separadas; CO mantiene su tratamiento anterior. No se expone el cálculo preliminar conjunto como obligación de una planilla separada.

La evidencia hipotecaria/cesión no puede reutilizarse como soporte de otras deducciones o de coordinación patronal sin revisión específica. Se conserva trazabilidad a documentos y movimientos existentes; no se crean gastos, transferencias, datos personales ni movimientos bancarios.

## Ejemplos comprobados

1. Ingresos propios $30,000 y $20,000; una residencia con $8,000 de intereses asignada a A: deducción A $8,000, B $0. Bases netas con exención personal: $18,500 y $16,500. No se divide la hipoteca por mitad.
2. La misma residencia asignada a B, con historia de ingreso de $20,000: límite candidato $6,000 por 30% de su ingreso, sin utilizar los $30,000 de A.
3. Principal $8,000 para A y segunda $4,000 para B: cada uno reclama su residencia. Con cesión escrita de ambas para A: intereses $12,000 sujetos a límite propio $9,000; no se toma el límite no utilizado del cónyuge.
4. Dos préstamos sobre un inmueble, intereses $40,000 y base histórica propia suficiente: deducción agregada $35,000 una sola vez. La excepción de edad se prueba por separado.
5. Un límite con fracción de centavo conserva el resultado exacto y deja el cálculo pendiente de redondeo oficial.

## Validación

92 ejecuciones Vitest, todas aprobadas: 60 iniciales (26 nuevas y 34 de modalidades), cuatro dirigidas (tres nuevas y una repetida), 25 regresiones de Anejo A/482 2025, dos casos de edición/eliminación y un caso de certificado anual duplicado. Son 91 casos distintos: 32 nuevos y 59 regresiones.

Se cuenta conservadoramente un total de 95 escenarios incluyendo contraste/recuperación oficial, aislamiento de imports y una variación adicional de controles de evidencia. Sin suite general ni CI. TypeScript y lint dirigido requeridos; resultados en docs/stages/evidence/pr-2026-separate-mortgage/execution.json. No se realizaron pruebas autenticadas de navegador ni dispositivos físicos; no se publicaron cálculos candidatos.

## Pendientes delimitados

- Puntos de origen/descuento, su pago/financiamiento y prorrateo; préstamos especiales y cooperativas.
- Reclamantes que no son deudores/codeudores: requisitos de 1033.15(a)(1)(F),(G), prueba de pago total y declaración correspondiente; no se consideran resueltos con la cesión entre cónyuges.
- Certificados combinados o conciliaciones con varios tratamientos/varios pagos que requieren una distribución documental específica.
- Negocios, otros casos especiales de CO/separada, créditos/pagos/retenciones finales, documentos y mapeos oficiales 2026, equivalencia independiente y aprobación del propietario antes de activación.

No se cambiaron diseño, login, lector, balances, transferencias, datos de usuarios, servidor ni revisión mensual.
