# PR2026 — resumen IRA y reinversiones documentadas

Estado: implementado, verificado y publicado como versión227.

## Corrección

El resumen IRA antes utilizaba entradas de efectivo, que incluyen una reinversión indirecta. La planilla ya excluía esa reinversión después de revisar su evidencia. Ahora ambos reutilizan la misma coordinación de distribuciones: diferimiento de primera vivienda, distribuciones ordinarias y cualificadas, exclusión bancaria anual/trimestral y rollovers/conversiones. Se extrajo esa composición existente a una función común; no se duplican fórmulas ni se cambia la fuente financiera.

El resumen excluye únicamente referencias de reinversión cuya documentación, versiones, titular, instituciones, plazo y conciliación actual pasan los verificadores existentes. No se infiere una reinversión porque coincidan fecha e importe. Un retiro sin tratamiento, comprobante sustituido, corrección o transferencia revertida deja la estimación pendiente. Las aportaciones nuevas válidas siguen llegando al motor de reglas aprobadas, que distingue elegibilidad, deducción y ahorro. No se convierte el saldo inicial ni rendimientos en aportaciones deducibles. La estimación individual no agrega indiscriminadamente datos de varios cónyuges: conserva el total pero deja elegibilidad pendiente de atribución.

La nueva lectura se limita a PR2026; otras jurisdicciones/años mantienen su flujo existente. Se reutiliza el componente y el acceso IRA existentes. No se añaden pantallas ni registros. Las lecturas del componente tienen versión de solicitud: una lectura antigua no reemplaza la nueva, un error limpia el resultado anterior y desmontar cancela sus actualizaciones. Tema y acceso existentes intactos.

## Fuente y alcance legal

No se incorpora una regla contributiva nueva. Se reutilizan los verificadores y referencias oficiales documentados en pr-2026-ira-rollover.md, pr-2026-ira-indirect-conversion.md y pr-2026-ira-conversion-bank-election.md, incluido1081.03(d)(4), Reg8299 y el Código2026. La clasificación de una reinversión y su exclusión de aportaciones nuevas se mantiene separada de su ingreso tributable por conversión. No se prepara planilla federal ni se amplían eventos históricos.

## Verificación previa al paquete

76 casos aprobados:18 resumen,17 elección bancaria conversión,11 coordinación trimestral,12 conversión indirecta,15 retiro público conversión,1SQLite persistencia/restauración/reversión y2casos específicos de primera vivienda/construcción.32casos de vivienda no seleccionados fueron omitidos, no aprobados ni ejecutados. TypeScript y ESLint dirigidos aprobados; la comprobación TypeScript detectó inicialmente una anotación Cents del callback, corregida sin cambiar importes. Sin suite general/CI ni cuentas reales.

## Pendientes reales

Otras coberturas internas permanecen en el ledger: mezclas IRA, retención omitida fuera de exclusión certificada, conversiones intracuenta/entre años, CO/separada, beneficiarios especiales, capital/inmuebles y otros créditos/deducciones.482/CT2026 finales, redondeos y certificación no se declaran verificados. No se afirma preparación completa ni radicación.

## Paquete verificado

pr-2026-ira-contribution-summary-cb0cc77b9836,27,644,497bytes, profundidad8. Fábricas ajenas y aliasSW conservados, guard32 intacto. ArtefactoWeb3/3, paquete7/7 (cálculo y fuente inmutable, resumen, guardas, PDF y tres efectos reales del panel con fronteras de almacenamiento/plataforma simuladas).86casos antes deHTTP,87conservador incluyendo empaquetado. No se presentan las pruebas aisladas como recorridos autenticados o dispositivos físicos.

## Publicación verificada

Fuente local00e1d602bc34e3c6fecf0343964b58b22edde3ff/GitHub54512ac65bea2a0cf19e8ece3bfdfb29a081ef48, árbol idénticobb41ed58993708573609bb57415670ff65bce396. Site8d243b31b82a5110bfbb3056d60d595131896932. Versión227/appgver_1afd8e8949008191b85d703d86f88036; despliegueappgdep_6b185eb539d881918b39e815de5fdc35 succeeded. HTTP36/36 con hashes y caché verificados.87casos ejecutados,88/100 conservador incluyendo empaquetado. Sin CI/suite general, cuentas reales ni dispositivos físicos. Queda desarrollo interno: objetivo activo.
