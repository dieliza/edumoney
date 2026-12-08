# IRA2026: elección10% para pensionado de sistemaPR elegible

## Fuente y alcance

Código vigentePR revisión impresa28 mayo2026,1081.02(d)(1)(D)/(E)/(F): dueño o beneficiario que disfruta beneficios de SistemaRetiroGobiernoPR/instrumentalidades,Judicatura oMaestros puede elegir10% sobre distribución que no sea su aportación. Elección antes del pago, retención/remisión fiduciarias. No se infiere elegibilidad por empleador público o por cualquier pensión.
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.

Instrucciones oficiales2025F ParteI ColumnaF corroboran sistemas, base/retención y tratamiento separado de intereses; los intereses se reportan por otra categoría. Solo evidencia de mecanismo, no líneas/formulario2026:
https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf
SHA2569afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69.

Esta rama admite titular propio60+, IRA deduciblePR, parte tributable no bancaria certificada. No se impone fuentePR a categoríaD por analogía conC. Beneficiarios, menores60 e intereses bancarios/montos mixtos requieren su coordinación adicional; no se atribuye cobertura de todoD. UPR/AEE no se añaden como sistemas por analogía con reglas de planes gubernamentales; un empleador no sustituye la certificación del sistema formal que realmente paga el beneficio. No hay módulo federal ni evento histórico nuevo.

## Implementación

Reutiliza modalidad own-pr-source-election10 y prSourceElectionReview. electionCategory distingue pr-source-non-bank(C) y pr-public-retiree-non-bank(D); si falta, conservaC anterior. D requiere certificado vigente/versionado del sistema, fecha válida de inicio no posterior al retiro, confirmación de disfrute de beneficios al recibirlo y distribución no bancaria certificada. Rechaza confirmaciónPRsource de la otra categoría para evitar evidencia contradictoria.

Cambiar categoría conserva documentos/fecha de elección y todos los importes financieros; retira confirmaciones específicas y requiere revisarlas. Volver aC elimina solo la revisiónD de la selección actual, no los documentos guardados. Conservar categoría conserva su revisión. La entrevista normaliza las revisionesC antiguas sin invalidarlas, oculta campos de categoría ajena y usa componentes/temas existentes. Sin sección, botón o cuenta financiera nueva.

El importe interno certifiedEligiblePrSourceEarnings pasó a certifiedEligibleEarnings para no imponer una fuente aD. Es dato temporal del helper; el dato persistido del retiro sigue certifiedTaxable y su base, sin migración SQL ni borrado. Se mantieneAGI, el cálculo compartido10/15, prorrateo y crédito único de retención ya conciliado en216. No se da otra exención de pensión a la distribuciónIRA, ni se crea ingreso/transferencia financiera nueva. Mensajes de revisión ahora identifican categoría/tasas generales sin describir todo caso como capital15% u origenPR.

## Verificación

70 ejecuciones, todas aprobadas:21 casosD/cambio de categoría,24 del validadorC y21 integraciónC,4SQLite/respaldo(bank exclusion,heredada,C,D). Verifica los3 sistemas, documento vigente y sustituciones, fechas/beneficios, rechazo de sistemas no acreditados, certificación no bancaria, ausencia de falsa fuentePR, confirmaciones contradictorias, cambios de categoría, conjunta ordinaria, conservación de documentos/importes y respaldo sin alterar fondos/movimientos. TypeScript yESLint dirigidos finales aprobaron;diffcheck limpio. No suite general/CI/cuentas reales.

4 contrastes de fuentes/arquitectura suman74/100 antes de paquete. Reservados1pack,3artefacto,4paquete/PDF y1HTTP:83/100 si una solaHTTP. Repeticiones cuentan. SinQA autenticada ni dispositivos físicos por falta de cuenta vacía designada. Revisión oficial mensual/owner-only yPWAmanual seguras intactas.

## Pendientes

Interés bancarioB/E(exclusión100 y tasa/crédito), distribuciones mixtas, beneficiarios/menores60 y conversiones; CO/separada y otras coberturas enledger continúan siendo trabajo interno. Fuentes finales4822026/CT/redondeos/certificación se mantienen externos separados. Objetivo no completado por este bloque; continuar autónomamente sin otroprosigue.

Paquete final pr-2026-ira-public-retiree-0dc6166cf5fa: Worker27,245,693bytes, profundidad8. Se materializó sin pérdida una cadena para mantenercap8; no se elevóguard32. Aprobaron3 comprobaciones del artefacto y4 empaquetadas, incluidoPDF no radicado;82/100 antes deHTTP. Módulos ajenos/SWalias preservados.

## Publicación217 verificada

Appf5643f5; Site80bf3fda25a948c3f467badf4940456ef5f5f554. Versión217 appgver_3bd8f75356208191880e232440f03a23. Despliegueappgdep_6b18367479c08191962919cb0952c6f7 succeeded. HTTP36/36 SHA/caché correctos, evidenciahttp.json. Una ejecuciónHTTP:83/100. NoQA autenticada/física, sin declarar cobertura completa ni radicación. Objetivo continúa.
