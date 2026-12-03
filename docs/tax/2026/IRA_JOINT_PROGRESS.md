# IRA conjunta y conciliación entre anejos — 2026

3 de diciembre de 2026. Continuación de 05c947d, rama feat/pr-2026-tax-completion. Código candidato únicamente; Web publicada sigue en v182. No se activan reglas ni se modifican bases de datos, pantallas o controles.

## Fuentes revisadas

- Código de Hacienda, 1033.15(a)(7)(B),(C),(D),(H), páginas impresas 179–180: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . Descargado nuevamente; SHA-256 coincide con 2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. Revisión impresa 28 de mayo de 2026, no la fecha del nombre del archivo.
- IRS, Notice 2025-67 y comunicado IR-2025-111: https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 . Base 2026 de $7,500; no se importan catch-up ni phaseouts federales automáticamente.
- Instrucciones Hacienda 2025, pp. 27–28, contraste conceptual, no formulario ni límite 2026: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . Admiten IRA del cónyuge sin ingreso en planilla conjunta; distinguen límites agregado y por persona y coordinación patronal/federal. Esta última no se presume resuelta.

## Implementación

La ruta conjunta ordinaria exige exactamente dos identidades revisadas, inventario completo de aportaciones, ingreso elegible confirmado de ambos y conciliación de su suma. No convierte saldos, pensiones ni ingreso de terceros en compensación elegible.

Las aportaciones se agrupan por persona en todas sus cuentas. Máximo candidato $7,500 por persona, sin transferir el límite no utilizado a su cónyuge; total restringido por ingreso elegible agregado. Se admite aportación para cónyuge sin ingreso propio. Si el ingreso combinado limita las deducciones, se requiere reparto revisado contra los máximos del motor, sin inventar asignación por orden del arreglo ni tratar una deducción como ahorro contributivo equivalente.

Se conservan exclusión por edad 75, balances iniciales e IRA no deducibles. Retiros/correcciones y tipos federales quedan pendientes. Una planilla individual con varias personas ya no puede multiplicar deducciones. Sin revisión suficiente, el total es null y el cálculo integrado no continúa.

La ruta nueva exige revisión expresa de que no necesita coordinación con un plan patronal cualificado o federal. Los casos que la requieren siguen pendientes: no se copia el tope histórico de $22,000 a 2026. Las modalidades separada/CO no quedan resueltas por esta ruta conjunta ordinaria.

## Conciliación entre anejos

Se bloquea reutilizar comprobantes entre pérdidas por siniestros, educación y préstamos/deducciones ordinarias. La división admitida de principal e intereses universitarios exige el mismo pago, certificado compatible y suma no superior al pago real. El soporte compuesto para conceptos no relacionados requiere otra implementación/revisión.

## Ejemplos controlados

- Ingreso elegible A $50,000, B $0, aportación $7,500 cada uno: deducción candidata $15,000. Exención conjunta $7,000, base $28,000 y contribución candidata $1,540 × 92% = $1,416.80, sin saldo final oficial ni radicación.
- Ingreso elegible combinado $10,000 y aportaciones $7,500 por persona: máximo conjunto $10,000. Reparto revisado $7,500/$2,500 concilia; sin reparto queda pendiente.
- A aporta $15,000 y B no aporta: máximo propio A $7,500; no utiliza automáticamente el de B.

## Validación

99 ejecuciones Vitest: 31 iniciales (21 IRA nuevas y diez regresiones), 42 de integración (siete nuevas, diez especiales y 25 educativas), una repetición dirigida y 25 regresiones de Anejo A/482 2025. Resultado: 98 ejecuciones aprobadas y un fallo inicial de fixture corregido; los 98 casos distintos quedaron aprobados. El escenario inicial omitía clasificación/revisión del gasto personal para comprobar reutilización; se completó la fixture, sin debilitar controles de actividad.

Una recuperación/comparación de fuente oficial lleva el conteo conservador a 100 escenarios del bloque. Sin suite general ni CI adicional. TypeScript y ESLint dirigido pasan; lint general conserva 116 errores y 41 advertencias previos. Sin pruebas de navegador ni dispositivos físicos. Revisión mensual y estado de aprobación intactos.

La preparación completa sigue pendiente: coordinación patronal/federal, modalidades separada/CO y demás exclusiones de FINALIZATION.md; documentos/mapeos finales 2026, equivalencia oficial y aprobación exclusiva del propietario antes de cálculos reales. Este avance no completa todos los anejos ni certifica la radicación.
