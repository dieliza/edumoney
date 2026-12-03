# PR 2026: negocios ordinarios por cónyuge

Entrega candidata del 3 de diciembre de 2026, posterior a cde7e72. Rama `feat/pr-2026-tax-completion`. No publica cambios ni activa reglas numéricas, no prepara planilla federal y no escribe movimientos financieros.

## Fuentes y alcance

Se contrastó nuevamente el [Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf), revisión **impresa 28 de mayo de 2026**, sección 1021.03(a)(3),(6), p. 43: atribución de actividad/servicios a quien genera el ingreso y contribución individual. La sección 1061.01(b)(2)(B), p. 349, incorpora las reglas pertinentes para separada. SHA y versión se conservan en SOURCE_MANIFEST.json. No se declara completado el barrido de enmiendas posteriores.

Las [instrucciones 2025](https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf), pp. 47–49 y 77–80, se consultaron en la copia preservada como contraste conceptual: atribución individual de negocios y tratamiento distinto de alquileres. La apertura por el buscador de esta sesión falló; no se atribuye a una nueva descarga ni a documentos finales 2026. No se copian sus coordenadas como mapeo 2026.

La ruta nueva admite negocios individuales ordinarios K (reventa) y M (servicios), hasta uno de cada tipo por persona, con titularidad y fuentes completas expresamente revisadas. No infiere titularidad del nombre de cuenta ni de quién tiene mayor salario. No aplica una distribución arbitraria a negocios compartidos, entidades conducto, alquileres N, J/L, pensiones o tasas especiales.

## Implementación

`pr-2026-married-business.ts` divide los movimientos versionados por negocio y titular y reutiliza `preparePr2026BusinessAdjustments` por persona. Esto permite dos negocios M o K de distintos cónyuges sin que la agrupación por letra mezcle sus gastos, inventarios, activos ni pérdidas. Se rechazan fuentes/activos duplicados, titularidad incompleta y movimientos editados o asignados al negocio incorrecto.

La conciliación anual se realiza sobre el expediente completo **antes** de dividirlo. Un comprobante que concilia varios movimientos no se vuelve a sumar como ingreso ni se compara contra un subconjunto incompleto. Los subconjuntos conservan las revisiones de gastos y documentos existentes; no crean registros.

El preparador controlado conserva el bruto y AGI distintos: costo de ventas reduce ambos según el motor existente; gastos operativos, depreciación y pérdidas admitidas afectan el resultado ajustado sin descontarse otra vez del bruto del factor regular. Cada persona tiene su negocio principal y sus arrastres; ninguna pérdida se usa automáticamente contra salarios ni contra el negocio del otro cónyuge. Las restricciones del motor de pérdidas e inventario siguen vigentes.

`pr-2026-married.ts` versión `.5` valida la evidencia de cada ingreso y suma solo el resultado ajustado por titular. En las filas de tipo `business`, `taxableAgi` se exige igual al bruto documental como comprobación de integridad; el AGI se obtiene exclusivamente del motor de negocios, no de esa fila. CO suma dos obligaciones candidatas; separada mantiene columnas independientes. La base CBA se exige por dueño de negocio incluso si solo tiene gastos. No se expone el núcleo preliminar conjunto como contribución CO/separada.

Los gastos médicos y las deducciones compartidas reutilizan AGI conciliado. IRA conserva sus controles actuales: esta ampliación **no determina todavía la remuneración neta elegible IRA del trabajo por cuenta propia**. Un importe IRA que exceda los salarios propios revisados queda pendiente de esa conciliación; no se acepta toda ganancia como remuneración elegible por defecto.

## Ejemplos independientes comprobados

- A: salario $30,000 + servicios $10,000 − gastos $2,000 = AGI $38,000, bruto del factor $40,000. B: salario $20,000 + servicios $5,000 − gastos $1,000 = AGI $24,000, bruto $25,000. Bases con exención individual: $34,500 y $20,500. Tablas: $2,450 y $805; al 92%: $2,254 y $740.60. CO antes de otros créditos: **$2,994.60**. No es liquidación final.
- Si A tiene gastos de $15,000, su pérdida $5,000 no reduce salario $30,000 ni ganancia $4,000 de B; se identifica para revisión de arrastre.
- Inventarios iniciales vendidos de $1,500 y $500 reducen cada negocio por separado; no se reparte una suma combinada ni se intercambian costos.
- Computadora de $1,200 de A: la adquisición capitalizada se reemplaza por depreciación candidata $200 una sola vez. No reduce el negocio de B.

## Verificación y límites

**98 ejecuciones Vitest, 74 casos distintos**: primera ejecución 24 (23 aprobados, un esperado numérico de fixture incorrecto); segunda 74 aprobados (30 casos nuevos, 34 regresiones CO/separada y 10 de integración de negocios). Se corrigió el esperado de $3,505.20 a $2,994.60 mediante la aritmética independiente anterior; no se cambió el motor para acomodarlo. Total: 97 ejecuciones aprobadas y un fallo inicial corregido. No ejecutar CI/suite general ni pruebas adicionales en este bloque.

TypeScript y ESLint dirigido: aprobados. ESLint general conserva la deuda preexistente de 116 errores y 41 advertencias; ver evidencia. No se probaron cuentas reales, navegador ni dispositivos físicos: esta ampliación no está conectada al producto publicado. Web v182 permanece intacta.

Pendientes antes de completar/activar: remuneración elegible IRA de trabajo propio, alquileres y demás actividades especiales, pensiones/capital/créditos en modalidades, distribución de pagos/retenciones y validación oficial independiente, documentos/mapeos/redondeos 2026 y aprobación exclusiva del propietario. **También siguen siendo obligatorios los pendientes hipotecarios de meses parciales y puntos al cancelar/refinanciar**, documentados en MORTGAGE_RULE_VERIFICATION.md; este bloque no los declara resueltos.

## Corrección posterior por comprobación oficial

La revisión de `67bd97c` encontró que la atribución por persona no completa la coordinación de pérdidas: 1033.01(b)(1) agrupa negocios principales de ambos cónyuges en conjunta. Se retira la presunción anterior de resultado matrimonial completo al calcular pérdidas solo por titular. Los casos de dos titulares con pérdidas corrientes/anteriores quedan pendientes explícitamente, también cautelarmente en separada hasta su revisión específica. Ver `MARRIED_VALIDATION.md`: 86 casos aprobados en este nuevo bloque; no hay activación.
