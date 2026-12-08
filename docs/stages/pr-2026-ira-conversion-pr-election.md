# PR2026 — elección de conversión IRA sobre rendimientos no bancarios PR

Estado: implementada, verificada y publicada como versión224.

## Alcance

La entrevista y el selector de tratamiento existentes admiten la elección del10% sobre todos los rendimientos tributables no bancarios certificados de fuentes de Puerto Rico en una conversión IRA cualificada. Se requiere elección documentada anterior al pago, ausencia de comisiones, base atribuida a la distribución y retención efectivamente remitida conciliada con un débito IRA negativo actual. No se asume que un rendimiento es de Puerto Rico, ni que toda conversión permite la elección. Las modalidades bancaria, ordinaria y esta elección son mutuamente excluyentes.

La proyección fiscal añade la clasificación preferencial al ingreso de conversión con importe financiero cero; reutiliza el motor existente de comparación ordinaria/preferencial y sus controles de deducciones, CBA y redondeo. No cambia fórmulas financieras, balances, transferencias ni el algoritmo de tasas. La retención se acredita una sola vez, incluso si el usuario ya la listó exactamente en la liquidación. No se aplica la exclusión bancaria a rendimientos no bancarios.

La conversión cualificada no hereda la penalidad de1081.02(g) ni la edad del rollover ordinario. Su elegibilidad y evidencia institucional siguen siendo obligatorias. Cambiar transferencia, comprobante o tratamiento elimina la elección anterior y sus confirmaciones. Se conservaron elecciones documentadas anteriores aplicables al pago2026; esto no construye un régimen histórico de eventos especiales.

## Fuentes

Código oficial2026 y SHA ya comprobados en `pr-2026-ira-indirect-conversion.md`.1081.03(d)(4)(A)(i) incorpora1081.02(d) y sus retenciones; inciso(ii) excluye(g).1081.02(d)(1)(C) permite la elección para ingresos no bancarios de fuentes PR y dispone10% para pagos posteriores a2018; requisitos de elección y remisión en(E),(F). Revisadas páginas504–505 y513–514 impresas. Se reutiliza la constante legal2026 del motor de evidencia ya existente, no un porcentaje editable por el usuario. No se aplica12.5% anterior a julio2003. No se prepara planilla federal.

## Pruebas de fuente

60 ejecuciones, todas aprobadas:17 iniciales,3 controles adicionales y40 de almacenamiento/regresión. Verifican elección inválida o tardía, documento cambiado, importe/retención/base disconformes, ajuste revertido/reutilizado, modalidad contradictoria, pago manual no duplicado, conversión indirecta y ausencia de penalidad prematura en conversión cualificada. Incluyen casos donde gana el cálculo ordinario y donde gana el preferencial, así como copia/restauración y reversión enSQLite sin ingreso/gasto financiero nuevo. TypeScript y ESLint dirigidos aprobados. Sin CI ni suite general.

## Pendientes separados

Esta rama aún no admite retiro público bajo(D), mezcla de categorías, elección bancaria de conversión, elección de conversión sin retención efectivamente registrada, cómputo opcional/separado con retención, conversión intracuenta o cruce de años. Son desarrollos internos pendientes, no una afirmación de que la ley los prohíba. Siguen pendientes las demás coberturas del ledger y las verificaciones externas482/CT2026/redondeos/certificación. No hubo prueba autenticada ni de dispositivos físicos por falta de cuenta vacía designada.

Paquete pr-2026-ira-conversion-pr-election-54d7fd4d158b:27,278,758bytes, profundidad máxima8. Fábricas ajenas y aliasSW conservados; artefactoWeb3/3 y cálculo/guardas/PDF del paquete3/3 aprobados.66 casos ejecutados antes deHTTP. Nuevo módulo67600; el motor de tasas existente se reutiliza sin modificarlo.

## Publicación verificada

App2760fd0; Site79ac4679aae8b19e1d0ac787f68cdcc028412864; versión224/appgver_3131348178948191bda8afc04169a64f; despliegueappgdep_6b18532090fc8191a007bed12bd9c898 succeeded. HTTP36/36 con hashes y caché verificados.67 casos ejecutados, más1 empaquetado comprobado:68/100 conservador. Sin CI/suite general, cuentas reales o dispositivos físicos.
