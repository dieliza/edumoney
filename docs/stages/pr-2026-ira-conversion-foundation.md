# ConversiónIRA2026: base financiera y evidencia directa

Estado interno, NO publicada/activada. Producción218 permanece verificada. Continuar la integración sin otra autorización; este bloque no completa conversiones ni el proyecto.

## Reglas verificadas

CódigoPR vigente, revisión impresa28 mayo2026, SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
1081.03(d)(4)(A)(i): ingreso/retenciones conforme1081.02(d), sin exención general de rollover. (A)(ii): no aplica penalidad1081.02(g) a conversión cualificada. (A)(iii)12.5% solo antes1julio2003; no se implementa ese módulo histórico ni se usa tasa para2026. (B)/(C) transferencia/conversióndeducible->nodeducible, excepcionesprepagadas1081.06 requieren revisión aparte. (e)(1) requisitos1081.02(d)(4); no se toma esta transferencia en límite1081.02(d)(4)(B). Párrafofinal(e) aportación cualificada igual distribución menosretenciones legales.

Reglamento8299, SHA256b2c1b39395bc81368d91a27b27dced936e98fd10a8fa0cb739a9ff80c1cf5221:
https://hacienda.pr.gov/sites/default/files/8299.pdf
1081.03(d)-2(b)(2)/(c): ingreso del año menosbase atribuible, tributación1081.02(d1), no penalidad10%. Ejemplos2002 no se transforman en reglas/tasas2026. Primera rama:traspaso directo completo, propio titular, ambasIRA dePR,deducible->nodeducible,sin retención/comisiones/sucesión/prepago/régimenpreferencial. No importaciónRothfederal, ni conversión intracuenta/indirecta automática.

## Base financiera

IraStore.convertBetweenPrIras registra operación previamente realizada/acordada por usuario, NO transferencia bancaria. Usa la transacción existente del ledger yfunds.transferInTransaction con origen/destino restringidos, nunca paso por dinero disponible. Es idempotente con mismoID/datos y rechaza reutilización incompatible/revertida. Tipos y aperturasPR, fecha efectiva/año, importe y saldo se validan. Metadata anual y movimiento se confirman/revierten juntos. No se alteran fórmulas de fondos ni cuentas existentes; es un método aún no conectado a botones/UI.

iraCashContributionsForYear separa dinero nuevo de movimientos entreIRA, excluyendo transferencias internas del conteo anual sin borrar crecimiento/historia. IRAScreen/IRATaxPanel usan la misma función para no consumir límite anual con la conversión. Aportaciones desde disponible/reserva siguen contándose; apertura/rendimientos no se convierten en aporte. Necesita integrarse el flujo de selección existente antes de publicar.

## Evidencia contributiva

reviewDirectIraConversions2026 valida transferencia directa actual desde origenIRA deduciblePR hacia destino no deduciblePR, versiones de cuentas/transferencia/comprobante, titular, base certificada/ingreso y ausencia de efectivo recibido/retenciones/comisiones/otros regímenes. Rechaza ingreso financiero duplicado vinculado al documento y línea repetida/IDrepetido. No impone límite anual de rollover a conversiones múltiples. Devuelve importe tributable yIDs que deberán excluirse de nuevas aportaciones, sin escribir finanzas ni calcular toda la planilla. annualIntegrationReady:false indica helper separado, no activación.

Próximo:integrarlo eniraRollovers(selector y revisión anidada), proyección tributaria ordinaria con cash0, excluyendo destino del nuevo aporte; mantener balances e ingresos financieros intactos. Conectar operación dentro del flujo existente, sin nuevos botones/secciones. Revisar etiqueta/historia ycontrato de módulos reales antes de empaquetar.

## Verificación y conteo

89 ejecuciones de código, incluidas fallas/repeticiones:20primerasfallaron ensetup porIDs ficticios sin prefijoira:,20repetidas(19aprobaron/1expectativaincorrecta de mantener cada subbalanceigual),1repetición aprobada al comparar disponible/restringido/total envezdesubbalance que sídebemoverse,16evidencia conversión aprobadas,32regresionesIRA aprobadas. Las validaciones no se debilitaron para fixtures. TypeScript detectó movementId nullable del documento; se agregó guarda, luegoTS/ESLintfinales ydiffcheck aprobaron. No suite general/CI.

5 contrastes coherentes fuente/arquitectura incluyendomapeoWeb:94/100 total. Bloque sin pack/artefacto/HTTP porque todavía no se activa la función. No repetir pruebas sincausa. El próximo bloque sustantivo de integración tiene su conteo propio, no se resetea este para repetirlo. No cuentas reales niQAautenticada/dispositivosfísicos.

## Empaquetado siguiente: cuidado con identidad existente

60013IraStore,60010IRAScreen,60011IRATaxPanel vienen de docs/stages/evidence/ira/package.json(report/imports), además de web-enhancements/ira/filemap.json. No permitir que generador asigneIDs nuevos a pantallas/claseyaexistentes: duplicaría funciones. Sembrar registros y entradas de esosreportes yexternalsreact-native igualpackage/deletion.cjs, no recorrer dependencias nativas duplicadas.

Verificar que fuentesbase de60010/60011 coincidan con el códigoWebreal antes de sustituir factories completas, para no revertir ajustes visuales hechos enWorkermientras secompila fuente. Si haydiferencias, conservarlas y aplicar cambio específico. Clonarpacker218,guardarcap8/guard32/PWAmanual,verifyartifactdespuésdepack yHTTP producción. NuevosIDs67300+ disponibles. No publicar hasta conectar cálculo/entrevista y probar recorrido empaquetado.
