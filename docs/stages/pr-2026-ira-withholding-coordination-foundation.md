# PR2026 — fundamento de retenciones IRA y exclusión coordinada

Estado: fundamento interno implementado y probado. NO publicado ni conectado al cálculo anual todavía. Producción sigue en220. Continuar la integración sin otra autorización.

## Implementación

- `pr-2026-ira-conversion-withholding.ts`: verificación de solo lectura de retención ordinaria de intereses bancarios elegibles, elección de tributación ordinaria y ausencia de exclusión al retener/comisiones. Exige certificación actual, importes verificados, cuenta deduciblePR de origen, fecha2026 válida y débito correctivo IRA negativo existente del mismo origen/fecha/importe. Comprueba bruto-retención=neto y que el interés elegible, sin exclusión en origen, equivale a10veces lo retenido. No acepta penalidad, contribución final/preferencial ni una retención genérica como crédito. Los importes con exclusión ya aplicada en origen requieren ampliar su prueba, no se inventa esa exclusión.
- El verificador rechaza ajustes previamente reservados. Devuelve evidencia bancaria compatible con el componente existente, la identidad canónica de la línea de evidencia y el ajuste consumido; no ejecuta movimientos ni acredita pagos por sí solo. `annualIntegrationReady:false` es intencional hasta conectar la coordinación global.
- `pr-2026-ira-bank-coordination.ts`: reutiliza el límite legal del helper existente y asigna una sola exclusión anual por titular al conjunto de distribuciones ordinarias y conversiones. Separa identidades de filas por rama y retorna asignaciones/subtotales distintos. Rechaza identificadores repetidos dentro de una rama, datos externos incompatibles y asignación de100USD a cada rama.
- `pr-2026-ira-bank-exclusion.ts`: solo amplía el tipo de entrada a sus cuatro campos utilizados. No altera el algoritmo, límite ni fórmulas existentes.

## Fuentes

Las referencias y SHA oficiales comprobadas están en `pr-2026-ira-indirect-conversion.md`:1081.03(d)(4)(A)(i) remite a1081.02(d);1081.03(e) permite neto tras retención aplicable;1023.04/1031.02(a)(3)(K)/1053.04(b) coordinan intereses y exclusión. El inciso1081.03(d)(4)(F) pertenece al régimen de12.5% para distribuciones anteriores a julio2003, no se aplica a2026. No se amplían eventos históricos ni se prepara planilla federal.

## Verificación

65/100 ejecuciones en este bloque:20 iniciales del verificador+6 coordinación+39 posteriores (24 verificador con controles adicionales de cuenta/fecha y15 regresiones de exclusión bancaria). Todas aprobadas. TypeScript y ESLint dirigidos aprobados. Sin CI/suite general, cuentas reales, navegador autenticado ni dispositivos físicos. No paquete niHTTP porque no se publica un fundamento sin integrar.

Logs locales: `/tmp/edumoney-conversion-withholding-tests.log`, `/tmp/edumoney-bank-coordination-tests.log`, `/tmp/edumoney-bank-coordination-regressions.log`, `/tmp/edumoney-bank-coordination-types-final.log`, `/tmp/edumoney-bank-coordination-lint.log`, `/tmp/edumoney-bank-coordination-final-lint.log`.

## Integración que sigue — trabajo interno, no bloqueo externo

1. Agregar prueba bancaria opcional a conversión, respetando la modalidad sin retenciones ya publicada. Conciliar el neto de la transferencia y el débito retenido contra el bruto; excluir la comisión y penalidad. Confirmaciones previas quedan invalidadas al cambiar transferencia/prueba.
2. Preparar una coordinación global antes de procesar ramas en la evaluación anual. Compartir asignaciones por titular entre ordinary y conversiones; no restar100USD en cada rama. Cada rama reporta solo su exclusión. No mutar la fuente financiera.
3. Exponer/reservar ajustes de todas las distribuciones ordinarias, elecciones y penalidades para impedir reutilización en conversión. Reservar evidencia de retención y verificar los documentos actuales. No confundir línea de retención con sumario anual compartido.
4. En la proyección fiscal de conversión, ingreso financiero cero, bruto tributable menos exclusión coordinada, retención acreditada una sola vez y base exenta separada. Integrar liquidación/propietarios/AGI y PDF; rechazar pago manual duplicado o discrepante. Probar conjuntamente ambas ramas, reversión/cambios de evidencia, SQLite/restauración, controles de interfaz y paquete.
5. Reutilizar entrevista y componentes, sin pantallas ni botones adicionales. Empaquetar desde220 con manifiesto de módulos previo `pr-2026-ira-indirect-conversion`, IDs nuevos67400+, profundidad8/guard32, artefacto después del paquete, PDF yHTTP. Publicación Web autorizada; no despliegue nativo.

Siguen pendientes otras modalidades y coberturas internas documentadas en el ledger; no declarar todo el proyecto completado.

Actualización posterior: el fundamento se integró y publicó en221; ver `pr-2026-ira-conversion-bank.md`. El verificador ahora exige también confirmación explícita de que la base no incorpora la exclusión anual. La descripción inicial documenta el estado de aquella etapa, no el estado actual de producción.
