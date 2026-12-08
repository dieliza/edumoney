# IRA2026: validación del régimen electivo para rendimientos de fuentePR

Estado: infraestructura interna verificada, NO importada todavía por entrevista/motor anual, NO publicada. Producción sigue215. No se ha aplicado una nueva tasa a usuarios. Continuar autónomamente con integración; no es un bloqueo externo ni requiere otro permiso.

## Reglas leídas

https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
Revisión impresa28 mayo2026, SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. Consulta8 diciembre2026. Extractos guardados.

1081.02(d)(1)(C)(i): elección sobre rendimientos de fuentesPR, excluidos intereses1023.04 y recuperación de aportación/base; tasa10% para pagos posteriores a2018. No reutilizar encabezado histórico17%. (C)(ii) fuentePR requiere definición institucional/reglamentaria; el usuario no escribe un porcentaje para inventar fuentePR.
(E) elección antes del pago fiduciario; (F) retención/remisión. El validador requiere certificado institucional de categoría, nacimiento/fechas/importes, elección previa documentada y retención ya conciliada como ajuste negativo existente, nunca crea ni cobra dicha retención. Conserva el importe bruto, base asignada y rendimientos elegibles separados.

1023.04 regula otra categoría de interés bancario, elección/plazos y exceso retenido contra contribución regular; no trasladar automáticamente ese crédito al régimen(C). (D) incluye sistemas de retiro públicos específicos, no cualquier pensionado ni todos los rendimientos. Estas modalidades requieren su comprobación propia.

1033.20 exige prorratear deducciones1033.15 cuando ingreso preferencial≥20,000USD, con segregación deAGI. No basta con borrar el rendimiento de la fuente o sumarle10% al saldo anual. Tampoco se puede confundir retención final con penalidad temprana o crédito ordinario. Integración anual debe coordinar esta regla, contribución básica alterna y liquidación/evidencia antes de activación. Se leyó1021.02(a)(2); no se ha certificado con ello exclusiónCBA general por analogía con1081.01(b).

## Código y pruebas

`pr-2026-ira-final-tax.ts` valida la rama propia60+, IRA deduciblePR, fuentePR no bancaria, sin herencia/conversión/reinversión/exceso. Certifica base para esta distribución, requiere bruto=base+rendimientos y retención10% exacta, neto=bruto−retención. Vincula ajustes/ingresos existentes/versiones/documentos actuales; permite reservar ajustes usados por otros tratamientos; no reutiliza retiro, línea de certificado ni ingreso. Una falta invalida todo resultado revisado, sin modificaciones financieras. Se mantiene `annualSettlementReady:false`: no es un motor anual autónomo ni una nueva fórmula aplicada a balances.

24 ejecuciones de prueba:19 iniciales y5 dirigidas después de añadir confirmación institucional de nacimiento/fechas/importes. Todas aprobaron. TypeScript yESLint dirigidos finales aprobaron;diff--check limpio.4 contrastes de reglas/arquitectura:28/100 consumidos en este bloque. No CI, suite general, cuentas reales ni autenticación/dispositivos. Sin paquete/publicación porque aún no hay integración anual. No repetir esas24 pruebas sin cambio que lo justifique; reservar presupuesto para integración y artefacto. Es posible abrir otro bloque sustantivo al desarrollar coordinación anual, conservando trazabilidad.

## Siguiente implementación

Reutilizar `ordinaryIraWithdrawals`, entrevista/temas, fuente común y reglas de base/exclusión existentes donde corresponda; evitar nueva sección/botón financiero. La representación anual debe conservarAGI relevante, distinguir ingreso preferencial del ordinario, atribuir deducciones y no acreditar retención final dos veces. Revisar instrucciones oficiales2025 solo como evidencia de mecanismo, no mapearlas a4822026 ni atribuir vigencia a líneas2026. Verificar fuentesPR de(C)(ii) y crédito por exceso aplicable antes de completar. RegímenesB/D/conversiones y otras coberturas siguen internos. Formulario final4822026/CT/redondeos/certificación externos permanecen separados.

## Aclaración posterior durante integración

La evidencia específica del AnejoF2025 indica que la retención de rendimientosPR IRA se acredita contra responsabilidad anual. No se implementa como pago irrevocable fuera de liquidación. El helper aún no publicado se renombró a pr-2026-ira-pr-source-election.ts y campos a retención preferencial. Ver pr-2026-ira-election-coordination.md. El documento anterior describe la etapa de evidencia y no sustituye este hallazgo posterior.
