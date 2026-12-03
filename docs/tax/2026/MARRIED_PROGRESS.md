# Separada y cómputo opcional CO — ruta ordinaria 2026

3 de diciembre de 2026. Continuación de 36a0ff4, rama feat/pr-2026-tax-completion. Se implementan asignación y cálculo candidato para casos ordinarios delimitados. No significa que todos los casos de ambas modalidades estén terminados. No se desarrolla planilla federal, se activan reglas ni se modifica Web v182.

## Fuentes

Código oficial de Hacienda, revisión impresa 28 de mayo de 2026, SHA preservado 2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf

- 1021.03(a)(1)–(6), página 43: ingreso de servicios por quien lo genera, otras partidas por mitad; deducciones compartidas de 1033.15(a)(1)–(4),(10) y deducciones individuales de (5)–(9); mitad de exención de dependientes; cálculo por cónyuge como individuo.
- 1061.01(b)(2)(B), página 349: incorpora esas reglas para planillas separadas con excepción de la selección de vivienda en 1033.15(a)(1)(E).
- 1021.01(b)(6),(c), páginas 35–36, y 1021.02(b)(4), página 41: ajuste gradual y CBA por separado. No se reutilizan umbrales históricos divididos por mitad.
- 1033.15(a)(10), página 182: pérdida de vivienda por mitad y límite de enseres $2,500 por cónyuge para CO/separada, con límites y evidencia revisados antes del reparto.
- Instrucciones oficiales de 2025, páginas 47–49, usadas para contraste de conceptos, sin trasladar casillas o formularios a 2026: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . Las búsquedas de este bloque se restringieron a fuentes gubernamentales; no se hizo un nuevo barrido legislativo exhaustivo ni se certificó el paquete final 2026.

## Implementación y alcance

pr-2026-married.ts reutiliza la preparación, deducciones, revisión IRA/patronal y motor numérico candidatos existentes. Exige dos cónyuges distintos, convivencia al cierre, elección y alcance ordinario de residencia completa PR revisados. Las asignaciones se hacen sobre el mismo snapshot del usuario: no se consulta la cuenta del cónyuge ni se mezclan datos entre usuarios.

La ruta admite salarios e intereses ordinarios sujetos a tasa regular. Requiere comprobantes actuales/versionados, línea certificada única, clasificación vigente y AGI revisado conciliado. El salario pertenece a quien lo genera; intereses ordinarios se distribuyen 50/50. No infiere AGI de depósitos netos, inventa ingreso ni acepta automáticamente tasas preferenciales, pérdidas empresariales o distribuciones especiales.

Las deducciones elegibles se establecen en las hojas existentes ANTES de repartirse: gastos médicos, donativos, hipoteca (solo CO en esta ruta) y pérdidas por siniestros. La exención por dependientes se divide por mitad, incluida la parte ya compartida con otro progenitor; la exención personal es individual y la de veterano se asigna a quien corresponde. Se conserva el límite agregado de pérdidas: $5,000 de enseres se convierte en $2,500 por cónyuge, sin duplicar el beneficio.

IRA, educación, principal estudiantil e interés estudiantil se atribuyen individualmente, con identidad y revisión de titularidad. Para CO se conserva la coordinación IRA conjunta; para separada se vuelve a calcular IRA con el ingreso elegible PROPIO y límites del plan patronal propio, sin tomar prestado ingreso del otro cónyuge. Se concilia la base IRA con los salarios ordinarios asignados en este alcance.

Cada columna usa el núcleo regular existente, su ingreso bruto y base neta, exención propia, ajuste gradual y CBA independiente cuando corresponda. CO suma las obligaciones candidatas antes de otros créditos; separada conserva dos importes independientes y no genera un saldo conjunto. El cálculo preliminar conjunto usado para construir las hojas no se expone como contribución de estas modalidades (workpaper.core es null).

Las fracciones permanecen exactas: si una mitad necesita redondeo oficial todavía no verificado, el cálculo queda pendiente. No se redondea un centavo a favor de un cónyuge de forma arbitraria. No se asignan retenciones, pagos, reintegros o créditos finales automáticamente; las columnas son obligaciones candidatas ANTES de otros créditos, sin radicación ni balance oficial.

## Ejemplos comprobados

- Salarios $30,000 y $20,000, sin deducciones ni dependientes: bases $26,500 y $16,500; tablas $1,330 y $525; reducción 92%: $1,223.60 y $483.00. CO: $1,706.60 antes de otros créditos. Separada conserva ambas cantidades sin sumarlas como saldo a pagar.
- AGI familiar $50,000 y gastos médicos elegibles $10,000: deducción familiar $7,000, repartida $3,500 por columna; no se aplica el umbral familiar otra vez a cada mitad.
- Cada cónyuge con ingreso bruto $60,000: total familiar $120,000, pero se usa la reducción 92% por cónyuge según la ruta comprobada, no 95% sobre el total familiar.
- Base neta de $500,000 por persona: ajuste gradual cero en cada columna, sin reducir indebidamente el umbral a $250,000.
- Cónyuge sin ingreso propio: la aportación IRA puede entrar en la ruta conjunta revisada; no se convierte automáticamente en deducible en una planilla separada con ingreso propio cero.

## Validación

97 ejecuciones Vitest: 22 iniciales, 11 dirigidas (diez nuevas más una corrección), 61 regresiones y tres finales (dos nuevas más una repetición). Resultado: 96 ejecuciones aprobadas y un fallo inicial de fixture corregido. Los 95 casos distintos terminaron aprobados: 34 nuevos y 61 regresiones. La fixture cambiaba un salario a cero sin cambiar la retención: el control rechazó correctamente retención mayor al bruto. Se corrigió el comprobante ficticio, sin debilitar la validación.

Se reservan tres comprobaciones/variaciones conservadoras adicionales (contraste oficial, segunda modalidad del caso de siniestros y aislamiento de imports): 100 escenarios en el bloque, incluyendo repeticiones. Sin suite general ni CI adicional. TypeScript y lint dirigido requeridos; resultados finales registrados en docs/stages/evidence/pr-2026-married/execution.json. No se ejecutaron navegador, cuenta real ni dispositivos físicos.

## Pendientes concretos

- Separada con intereses hipotecarios: selección de residencia y consentimiento escrito bajo 1033.15(a)(1)(E), con recálculo de elegibilidad. La ruta devuelve pendiente; no afirma que revisión de hipoteca conjunta baste.
- Empresas, pérdidas, pensiones/distribuciones, ganancias de capital y tasas preferenciales; elección individual de servicios de 1021.06/Anejo X; créditos extranjeros y demás beneficios especiales en estas modalidades. No se declaran resueltos con un simple reparto.
- Distribución validada de pagos/retenciones y créditos finales por modalidad; documentos y mapeo oficiales 2026, comparación independiente con resultados oficiales, aprobación exclusiva del propietario y pruebas autenticadas antes de activar cálculos reales.

Se conserva la investigación mensual. No hay cambios de UI, saldos, transferencias, datos de usuarios, reglas aprobadas o servidor.
