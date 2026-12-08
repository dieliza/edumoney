# PR2026: arrastres ordinarios individuales de capital

Se amplía la revisión existente de valores con orígenes documentados al iniciar2026. No hay pantalla separada, fuente financiera duplicada ni gasto financiero. La coordinación de arrastres entre cónyuges permanece pendiente explícita, sin mezclar saldos individuales.

## Fuentes y alcance

Código vigente consultado8 diciembre2026:1034.01(d)(3),(5),(6), revisión impresa28 mayo2026. Regla ordinaria de7 años y límite90% de la ganancia neta corriente; la pérdida admisible se considera corta. Se corroboró el orden con la guía oficialBI15-07 y el cálculo deD34 en instrucciones2025, sin usar tasas2014 ni convertir documentos/líneas2025 en2026. Fuentes y huellas en evidence/pr-2026-capital-carryovers/sources.json. La guía histórica se usa como contexto general de aplicación, no como módulo de un evento retroactivo.

Se requiere saldo no utilizado al iniciar2026 según planilla2025 radicada y todos los usos intermedios, origen2013+ ordinario, mismo contribuyente individualPR, evidencia vigente y ausencia de regímenes especiales/duplicados. Para2026,2019 es el último origen aún utilizable bajo7 años;2018 está vencido, se muestra sin deducir ni borrar su historia. No se aplican años/factores de propiedades bajo leyes especiales ni beneficiosCOVID.

El motor determina el máximo90% del neto corriente realizado después de pérdidas corrientes y antes del propio arrastre. No copia un límite extranjero ni convierte automáticamente el límite del exceso corriente1,000USD en límite del arrastre. Aplica primero contra la parte corta y luego contra la larga ordinaria, antes de comparar15% con tasas normales. Se exige elección explícita de aplicar primero los orígenes elegibles más antiguos; esto se presenta como asignación elegida, no mandatoFIFO inventado. No se redondea una fracción de centavo sin regla oficial. Un saldo íntegro inferior al máximo puede deducirse sin redondear ese máximo.

Sin ventas corrientes, conserva y muestra los saldos sin inventar ingreso ni movimiento anual. Si hay pérdida corriente y arrastre previo, no se aplican ambos descuentos sobre la misma ganancia: la pérdida corriente sigue su propio límite; la base alterna mantiene revisión independiente. Las deducciones/créditos y modalidades especiales no cubiertas conservan sus guardas.

## Trazabilidad

Un origen por año, documento/versión/línea y saldo revisado. Se rechaza reutilizar la línea de una venta corriente como saldo histórico, documentos sustituidos, reclamos duplicados y origen futuro. Guardado/restauración no modifica los movimientos ni disponibilidad. Si cambia el documento2025 durante la edición, el guardado se rechaza atómicamente sin eventos parciales.

Las pruebas encontraron una validación demasiado restrictiva previa: el bruto de un agregado anual podía tener parte corta y parte larga, pero la guarda solo aceptaba parte larga0 o igual al total. Se corrigió para aceptar una parte larga entera no negativa hasta el total, conservando controles de evidencia/versiones. Se verifican expresamente las partes negativas/superiores al total. El caso previo quedaba pendiente; no se calculaba una obligación incorrecta.

## Validación del bloque

75 ejecuciones de código:20 iniciales(19 aprobaron y1 detectó la validación del agregado mixto),3 dirigidas tras corregirla(1 repetición y2 casos nuevos),2 guardas de partes inválidas y50 regresiones/SQLite. Las comprobaciones finales aprobaron, incluyendo respaldo y rechazo de documento histórico modificado. TypeScript yESLint dirigido aprobados. No suite general niCI.

Ocho comprobaciones coherentes de investigación/contraste(incluidos buscadores sin resultados utilizables y alternativa oficial) y75 ejecuciones consumen83/100. Se reservan1 pack,3 obligatorias,4 empaquetadas y1HTTP:92/100. No se utilizaron datos reales ni hayQA autenticada/física sin cuenta vacía designada. Se conservaPWA y actualización manual segura.482 final2026/CT2026/redondeos/certificación siguen sin verificación íntegra; la salida es revisión no radicada. Objetivo activo mientras resten cónyuges, regímenesIRA y otras coberturas internas.

Artefacto final:pr-2026-capital-carryovers-931ca3a59ac6,26,888,844bytes, profundidad8. Módulos ajenos y servidor preservados. Tres comprobaciones obligatorias y cuatro escenarios empaquetados aprobaron(aplicación única, máximo90%, documento obsoleto pendiente yPDF). Conteo91/100 antes del recorridoHTTP; pendiente registrar entrega efectiva.

Entrega confirmada:versión213, deploymentappgdep_6b1825d54f108191b16d057e482c8fc2 succeeded;36 recursosHTTP coinciden conSHA256 y HTML/SW revalidables. App6a0b88f; Site8149b4207bb7a42c8263316b23c6bec6510d14b1. Total92/100. Objetivo activo: continúa coordinación por cónyuges,IRA y otras coberturas internas sin solicitar otro permiso.
