# IRA2026: elección10% conectada al cálculo anual

## Fuente y alcance

CódigoPR revisión impresa28 mayo2026:1081.02(d)(1)(C)/(E)/(F),1032.01,1033.20. Fuente/SHA/extractos conservados en pr-2026-ira-final-tax.md y pr-2026-ira-election-coordination.md. Instrucciones oficiales2025F/A2 corroboran inclusión del rendimiento enAGI, crédito de retención y comparación menor; no se trasladan líneas ni parámetros2025 a formularios2026.

Modalidad propia60+, IRA deduciblePR, rendimiento de fuentePR no bancario certificado, elección anterior al pago, base asignada y retención/remisión fiduciaria documentadas. No es tasa10% indiscriminada ni penalidad. Herencia, conversión, reinversión, exceso y categorías bancarias/gubernamentalesD requieren sus modalidades específicas. Individual y conjunta ordinaria; CO/separada conserva guarda explícita pendiente de coordinación. Fuentes finales4822026/CT/redondeos/certificación no se declaran completas.

## Integración

Se amplía el selector existente ordinaryIraWithdrawals y revisión anidada; no nueva sección, ruta o botón financiero. Usa temas/componentes existentes y fuente común. Cambiar modalidad preserva importes/documentos y retira confirmaciones incompatibles; volver a modo ordinario requiere revisión de titularidad/tributación. Documentos versionados y fechas mantienen trazabilidad. Versiones técnicas se seleccionan por documento y no se piden como campos nuevos.

66200 verifica la categoría con helper67100, conserva ingreso/base/retención separados y marca vista tributaria al10%. Se reutiliza ingreso financiero existente o vista fiscal de efectivo ya registrado; jamás se crea otro ingreso/transferencia financiera. Base certificada se ajusta solo en vista fiscal y comprobante fuente permanece intacto. La línea duplicada de un comprobante renombrado se identifica también por huella válida, no soloID local.

Preparación combina IRA10% y capital15% con helper compartido67101. MantieneAGI y la base alterna revisada independientemente, compara tasas normales/preferenciales y prorratea deducciones admitidas. No presume una exenciónCBA ni redondea porcentajes2026 sin fuente. Conserva guardas de deducciones/créditos especiales todavía sin coordinar.

Liquidación agrupa retenciones IRA conciliadas por comprobante y las incorpora como pago tributario revisado, sin registro financiero nuevo. Si ya existe la retención manual del mismo comprobante, la reutiliza; importes incorrectos o pagos duplicados quedan pendientes. Se concilian además todas las retenciones del expediente, no se omiten las de pensiones/salarios. El crédito subsiste cuando cálculo normal resulta menor. Una retención no se convierte en penalidad ni se cobra por segunda vez.

## Pruebas y límites

82 ejecuciones de código incluyendo repeticiones:15 integración iniciales(4 fallos por fixture con retenciones de pensión no declaradas en liquidación),4 repetidas aprobadas tras construir fixture sin retención de pensión;1SQLite/respaldo aprobado en intento donde archivo integración no llegó a transformarse por tipo sintáctico incorrecto;3 anuales(1 aprobado y2 fallos de fixture: expectativa médica calculada con piso equivocado y enum de largo plazo incorrecto),3 corregidas aprobadas(incluye alias),53 regresiones ordinaria/heredada/capital aprobadas,2 conjunta/CO(1 aprobado y1 fixture inválido mezclando liquidación individual y CO),1 repetición CO corregida aprobada. Los fallos se registran, no se presentan como82 aprobaciones iniciales. Reglas financieras y deducción médica existente no cambiaron; expectativa corrigió piso6% y reducción aplicable, no la fórmula.

Ejemplos sintéticos:AGI20,000USD y retención IRA500USD generan contribución483USD y sobrepago17USD; ingreso IRA50,000USD más pensión tributable15,000USD genera contribución5,161USD y pago161USD tras retención5,000USD. Caso médico conservaAGI100,000USD, usa deducción médica existente y prorrateo50%, contribución7,198USD y pago2,198USD; no se elimina ingreso preferencial deAGI. Mezcla capital15/IRA10 y conjunta ordinaria verificadas. Respaldo conserva retención y elección, fondos y movimientos idénticos.

4 comprobaciones coherentes de arquitectura/alcance suman86/100 antes del paquete. Reservados1pack,3artefacto,4paquete/PDF y1HTTP:95/100 siHTTP no se repite; repeticiones cuentan. TypeScript yESLint dirigidos finales aprobaron. Sin suite general/CI/usuarios reales/QA autenticada o física. Revisión mensual y aprobación de reglas automáticas exclusivamente por propietario intactas.

Paquete final pr-2026-ira-election-integration-c853dd254140: Worker26,901,438bytes, profundidad8. Aprobaron3 comprobaciones obligatorias del artefacto y4 empaquetadas, incluidoPDF no radicado. Antes deHTTP94/100. Módulos ajenos y aliasSW intactos.

## Publicación216

App257ccfd; Site4141c84d365540c4c079d90a626d4258ef56596d. Versión216 appgver_1eecabe9734881918a9c220727cfb63c. Despliegueappgdep_6b1833ccc6c4819186758657aed86ad4 succeeded. HTTP36/36 SHA/caché correctos, evidenciahttp.json. Una ejecuciónHTTP:95/100 total. SinQA autenticada/física. No se declara cobertura total ni radicación/certificación. Continúa desarrollo de categoríasIRA restantes y otras coberturas internas.
