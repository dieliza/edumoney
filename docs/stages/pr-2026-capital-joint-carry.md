# PR2026: arrastre de conjunta ordinaria de los mismos cónyuges

Se amplía el mismo control de arrastres de213. No se añade ruta ni cuenta financiera; el cambio es de revisión contributiva. No se suman automáticamente pérdidas individuales ni se trasladan saldos de un cónyuge al otro.

## Fuente y condiciones

Código vigente, revisión impresa28 mayo2026, consultado8 diciembre2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA256:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.

1061.01(b)(1): la conjunta ordinaria incluye ingreso total y computa contribución sobre ingreso agregado, sin dividir el ingreso entre cónyuges. Se mantienen1034.01(d)(3),(5),(6), regla ordinaria de7años y90% del neto corriente, ya verificadas en213. No se interpreta1021.03 para inventar asignaciones por columna. Cómputo opcional/separado permanece excluido de esta modalidad.

Se requiere constancia de mismos cónyuges y declaraciones conjuntas ordinarias desde el origen hasta2025 y en2026; saldo completo de conjunta2025 y usos previos documentados, titular fiscal compartido y confirmación específica del saldo conjunto. Una pérdida individual no se convierte en conjunta. Tampoco se aplica esta vía al cambiar pareja o modalidad. El titular compartido indica saldo fiscal de la declaración, sin modificar propiedad legal de activos ni cuentas.

Cambiar modalidad conserva importes, documentos, años e historia, pero elimina confirmaciones de elegibilidad y titularidad y exige revisarlas otra vez. No se reasigna el saldo por defecto. Los controles del formulario reutilizanChoices/MoneyFact/tema existentes. Las versiones antiguas individuales se normalizan sin borrar su revisión; las nuevas confirmaciones conjuntas son explícitas.

## Integridad y verificación

Un solo límite90% sobre neto agregado, no multiplicado por cónyuges. Aplicación corta/larga, vencimientos y elección de origen antiguo conservan lógica213. Sin ventas corrientes no se inventa ingreso; con exceso corriente y saldo histórico no se descuentan ambos sobre la misma ganancia. Fuente financiera, efectivo e historial intactos.

76 ejecuciones de código:14 iniciales de la nueva modalidad,2 recorridos dirigidos por la raízCO/separada y60 regresiones/SQLite. Se simplificó una comprobación redundante de la ruta compartida y se conservaron en el conteo todas las ejecuciones originales. Todas aprobaron. TypeScript detectó durante desarrollo una reasignación aconst en la normalización del formulario; se corrigió antes del paquete. TypeScript yESLint dirigidos finales aprobados. El respaldo conjunto conserva la modalidad/documentos y todos los movimientos financieros iguales.

Tres comprobaciones coherentes de fuente/alcance más76 ejecuciones consumen79/100. Se reservan1 pack,3 obligatorias,4 empaquetadas y1HTTP:88/100. Sin suite general niCI. Sin usuarios reales niQA autenticada/física; se mantiene la necesidad de cuenta vacía designada. PWA/manual y módulos ajenos protegidos. No se declara482 final2026,CT/redondeos o certificación verificados. Objetivo activo: faltanCO/separadas,IRA y otras coberturas internas.

Paquete final `pr-2026-capital-joint-carry-7436a02da41f`: Worker26,892,238 bytes, profundidad estática8. Aprobaron las3 verificaciones obligatorias del artefacto y4 casos del cálculo/PDF empaquetados:87/100 antes del HTTP.

## Publicación214

App5f78cbc; Site2073aef2a76cc0318645a74ed95237a832c63024. Versión214, appgver_944f67eea908819187064301124854c3; despliegueappgdep_6b182b5432548191ba92eab931052a09 succeeded. HTTP36/36 con SHA/caché correctos. La primera ejecución HTTP detectó /sw.js anterior durante propagación; repetida aprobó. Conteo final89/100, incluyendo ambas ejecuciones HTTP. Evidencia http.json. No QA autenticada/física.
