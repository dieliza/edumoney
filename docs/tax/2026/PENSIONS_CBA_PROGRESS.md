# PR 2026: pensiones periódicas y créditos de contribución básica alterna

3 de diciembre de 2026. Continuación de `3805e69` en `feat/pr-2026-tax-completion`. Se conservan los cálculos en código candidato, sin modificar la Web publicada, bases de datos, datos financieros, reglas aprobadas ni el cálculo de 2025.

## Fuentes comprobadas

- [Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf): revisión impresa 28 de mayo de 2026. Se volvió a descargar por HTTP desde el entorno de desarrollo; SHA-256 `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`, 9,237,051 bytes, coincide con la evidencia anterior. El lector web de búsqueda falló al abrirlo en una consulta; la recuperación HTTP directa sí funcionó. No fue evidencia de que Hacienda hubiera eliminado el archivo ni de un error de EduMoney.
- Pensiones: sección **1031.02(a)(13)(A)–(D)**, páginas impresas 116–117. Edad al último día del año, límites anuales por pensionado y requisitos de separación, pensión/anualidad vitalicia o pagos periódicos cualificados. El motor no confunde una IRA o un pago global con una pensión elegible.
- Crédito extranjero CBA individual: **1021.02(a)(5)**, páginas 41–42, y límites de **1051.01(b)**, página 302. Requiere sustituir las bases por las de CBA; no copiar el crédito regular. No aplicar la limitación corporativa de 1051.03.
- Crédito por CBA de años anteriores: **1021.02(a)(6)**, páginas 42–43. Orígenes permitidos 2009–2013 y posteriores a 2018; reducción por la porción de CBA pagada atribuible a gastos no deducibles para los orígenes posteriores a 2018; uso máximo del 25% del exceso de contribución regular neta sobre CBA neta. El crédito no se vende, transfiere ni reembolsa.

Se consultaron búsquedas oficiales adicionales y las instrucciones de 2025 únicamente como contraste histórico. No se declaró completado un barrido legislativo exhaustivo, ni se importaron sus formularios/coordenadas a 2026. Los límites nuevos permanecen pendientes de aprobación del propietario antes del uso real.

## Implementación y conexiones

### Pensiones H/IE

`pr-2026-pensions.ts` agrega los recibos existentes del libro por persona. Exige enlaces/versiones y clasificación revisados, año, fecha de nacimiento, origen cualificado, separación de empleo y forma de pago. Aplica una sola exención anual de 15,000 si al cierre se tienen 60 años o más, u 11,000 en los demás casos, limitada al ingreso recibido. No multiplica el límite por número de pagadores, cuentas o comprobantes.

La ruta exige alcance ordinario no militar y participante revisados, además de recobro de costo explícitamente cero. Si falta revisión, es desconocida o hay cantidades sujetas a recobro de costo, queda pendiente; no calcula una razón de anualidad inventada. Beneficiarios, pensiones militares, seguro social, bonos/exenciones especiales y distribuciones globales no quedan certificados por esta ruta. Dos pensionados requieren revisión de radicación conjunta; no se incluyen terceros como si fueran otro declarante.

La actividad `pension` en el expediente reutiliza movimientos y revisiones existentes. No añade ingresos al libro, categorías financieras ni preguntas al flujo personal. La preparación conecta la pensión gravable a AGI y al núcleo, conserva retenciones reales y usa la base bruta revisada tras la exención. Con negocios K/M, las pérdidas siguen sin reducir salario o pensión.

### Créditos CBA

`pr-2026-alternative-credits.ts` calcula el crédito extranjero alterno usando contribución y bases CBA revisadas por separado. Reutiliza la aritmética de límites por país y global, conservando fracciones exactas. Exige revisar ajustes y confirmar ausencia de arrastres/reintegros extranjeros para esta ruta. Compara las contribuciones netas; no las suma.

La aplicación exige que el núcleo inicial tenga créditos extranjeros cero revisados. Detecta aplicación previa, incluso si el crédito utilizado fue cero, y bloquea volver a aplicar créditos extranjeros después del histórico CBA.

El histórico CBA verifica años de origen, evidencia única, impuesto alterno efectivamente pagado, regular neto, porción del **impuesto** atribuible a gastos no deducibles y uso anterior. Esa porción es un impuesto revisado, no el monto bruto del gasto. Aplica el límite 25% a la diferencia corriente, conserva el balance no usado y no lo trata como efectivo reembolsable.

`preparePr2026ControlledCase` conecta ambas revisiones al resultado candidato. La conciliación de pagos consume esa obligación una sola vez y exige confirmar que los otros créditos no vuelvan a incluir los ya aplicados en el núcleo. Todos los resultados conservan `productionEnabled:false`, `filingReady:false` y `finalAmountCents:null`.

## Ejemplos controlados independientes

1. Un pensionado cumple 60 el 31 de diciembre de 2026; recibe 20,000 y 10,000 de dos planes elegibles. Total 30,000; una exención de 15,000; pensión gravable 15,000. Con exención personal 3,500, sin otras deducciones, base 11,500: tabla 175 y factor 92%, contribución regular candidata 161. Las retenciones registradas de 4,000 se conservan separadas. El exceso candidato no se presenta como reintegro oficial aprobado.
2. Pensión gravable 15,000 y negocio principal con ingresos 3,000/gastos revisados 5,000: pérdida 2,000; no reduce la pensión. AGI candidato en este supuesto sigue siendo 15,000.
3. Núcleo regular 7,755.60/CBA 5,000. Bases extranjeras revisadas distintas: el crédito regular 1,551.12 y el alterno 500 producen netos 6,204.48 y 4,500; se compara el mayor, no se suman.
4. Histórico revisado: CBA pagada 1,000 − regular 500 − porción de impuesto atribuible a gastos no deducibles 100 = 400 generados; usado antes 50; disponible 350. En el núcleo de (3) antes de esos créditos extranjeros, límite corriente 25% de (7,755.60 − 5,000) = 688.90. Se usan 350 y permanece la obligación candidata mayor de 7,405.60.
5. Caso integrado con bruto 100,000, base regular 96,500 y base CBA revisada 100,000: regular candidato 18,381.60. Crédito extranjero regular limitado al impuesto extranjero **pagado** 3,000 (aunque el límite proporcional sea 3,676.32); crédito histórico revisado 1,000; obligación candidata 14,381.60. Retenciones 5,000: balance candidato 9,381.60. Sigue sin liquidación ni formulario oficial.

## Pruebas y límites pendientes

**85 casos distintos obtuvieron resultado aprobado.** Fueron **99 ejecuciones**, contando repeticiones: 98 aprobadas y un fallo inicial en un resultado esperado de la prueba que se corrigió. No hay fallos pendientes. El fallo detectó que el ejemplo esperado excedía el impuesto extranjero efectivamente pagado; no se cambió el motor para sobrepasar ese importe. Evidencia completa: `docs/stages/evidence/pr-2026-pensions-cba/execution.json`.

Las 62 regresiones seleccionadas de las partes anteriores y de 2025 pasan. Los casos omitidos por filtros no se cuentan como ejecutados ni aprobados. TypeScript y ESLint de los archivos modificados pasan. ESLint general conserva 116 errores y 41 advertencias ajenos a este cambio. No ejecutar más de un escenario adicional en este bloque ni disparar CI/suites generales.

No hubo pruebas de navegador o dispositivos físicos ni publicación. Siguen pendientes: recobro de costo/anualidades, beneficiarios y exenciones especiales de H/IE; aplicación extranjera con arrastres/tratados/reintegros; créditos completos de B/B2/CT y otros anejos; casos especiales restantes de negocios; verificación de reglas y documentos finales de 2026, precisión/redondeo, aprobación y activación con recorridos reales de una cuenta de prueba vacía. No todas estas tareas dependen de Hacienda: varias requieren más implementación propia.
