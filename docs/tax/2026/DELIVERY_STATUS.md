# Entrega de EduMoney Web · 4 de diciembre de 2026

## Publicación comprobada

**Versión 188**, ampliada desde las versiones 184–185. Web: https://edumoney-web.diegoluissantospabon.chatgpt.site . Aplicación fuente: `d16f3bcdf52bfcc73f12c18631a657e9063a6819`, rama `feat/pr-2026-tax-completion` de `dieliza/edumoney`. Site: `a3a158f13ce3337bdd492e808bebf286987e840f`. No se publicó una aplicación nativa Android/iOS.

Se atendieron consecutivamente motor, atribución, integración de producto, conciliación anual, verificaciones y publicación; no se solicitó otro comando del propietario entre etapas.

| Área | Resultado entregado | Límite real |
|---|---|---|
| Pérdidas entre cónyuges | Separada conserva las pérdidas de cada dueño. CO coordina principales y casos secundarios con absorción corriente determinada; conserva los remanentes por origen y no reduce salarios ni pensiones. | CO con repartos ambiguos, varios orígenes anteriores u órdenes especiales no se declara completo. |
| IRA | Aportaciones reales, reversiones, certificación anual que reemplaza en vez de duplicar efectivo, remuneración por persona y deducción diferenciada de ahorro contributivo. | Distribuciones, casos de tipo/jurisdicción y situaciones especiales sin reglas/evidencia completas permanecen pendientes. |
| Salarios | Concilia nómina, encasillado 11, documentos/versiones y retención; la vista contributiva no modifica el libro. | No inventa exclusiones ni distribuye un total anual entre talonarios sin cifras comprobadas. |
| Deducciones | Usa varios pagos existentes bajo una certificación anual; conserva límites, titularidad y controles de doble uso. | No convierte cualquier documento en evidencia de elegibilidad ni genera créditos automáticamente. |
| Negocios y pensiones | Casos ordinarios combinados en CO/separada con exención por participante, titular y retención propios. | Suma global, recuperación de costo y otros tratamientos especiales necesitan reglas específicas. |
| Entrevista y PDF | Se reutilizan pantalla, componentes, guardado, fuentes y descarga existentes. Guardado con huella y versión rechaza fuentes cambiadas de forma atómica. | El PDF de revisión no se presenta como el formulario oficial 482 de 2026 ni como planilla radicada. |
| Protección de funciones anteriores | Conservación comprobada de fábricas no modificadas y verificación del dashboard, cambios entrantes, lector protegido y PWA. | No equivale a certificar todos los recorridos autenticados ni equipos físicos. |

## Pruebas

501 ejecuciones Vitest aprobadas entre los seis bloques sustanciales, incluidas repeticiones (98 de coordinación, 86 de integración, 89 de fuentes anuales, 84 de pérdidas corrientes, 80 de arrastres ordinarios y 64 de remanentes COVID). Contadores conservadores por bloque: 100, 99, 100, 97, 98 y 90 con sus comprobaciones documentales/artefacto/entrega. No se ejecutó la suite completa ni CI que excediera el límite. TypeScript y lint dirigido aprobados; la deuda general anterior de lint no se presenta como corregida.

Los recursos entregados se comprueban mediante sus hashes y las cabeceras de revalidación del HTML y service worker. No se tocaron registros financieros reales, no se hicieron cobros ni transferencias bancarias y no se enviaron datos financieros personales a investigación.

## Lo que impide declarar completa la preparación contributiva

1. Falta identificar/verificar el paquete final 482, instrucciones y parámetros CT del **año contributivo 2026**, y comprobar precisión/orden de redondeo oficial. Las publicaciones localizadas en 2026 que corresponden al año contributivo 2025 se conservan solo como referencias de ese año.
2. Quedan tratamientos específicos de alcance especial: múltiples pérdidas anteriores/repartos ambiguos entre negocios en CO, distribuciones y tipos especiales de retiro, créditos cuya elegibilidad no está automatizada y ciertos eventos hipotecarios. No se atribuye esa programación a Hacienda ni se activa con un supuesto genérico.
3. Falta la validación integral de expedientes completos contra resultados oficiales y recorridos autenticados con una cuenta vacía designada. No hay una cuenta de prueba designada ni verificación de iPhone/iPad/Android físicos en estos bloques; no se usaron cuentas reales para suplirla.
4. Preparar un resumen o borrador no radica oficialmente ni acredita certificación de EduMoney como proveedor autorizado.

La autorización para continuar ya está dada; ninguno de estos puntos se describe como una nueva aprobación pendiente del propietario. La preparación completa permanece pendiente de resolver estos límites.

Detalles: `COORDINATION_COMPLETION.md`, `REVIEWED_INTEGRATION.md`, `ANNUAL_SOURCE_RECONCILIATION.md` y las evidencias `docs/stages/evidence/pr-2026-{coordination-completion,reviewed,annual}`.

Ampliación de pérdidas corrientes: `CURRENT_SPOUSE_BUSINESSES.md`, con evidencia de publicación en `docs/stages/evidence/pr-2026-current-loss`.

Arrastres ordinarios: v187 integra varios orígenes 2021–2025 con un solo límite y evidencia por año dentro de la entrevista/PDF existentes. Incluye titularidad y casos CO inequívocos. Los periodos anteriores, 2020 especial y cruces que requieren otra ordenación no se declaran terminados. Ver `PRIOR_LOSS_SERIES.md` y `docs/stages/evidence/pr-2026-carryover`.

Remanente COVID: v188 integra el principal documentado de 2020 cuando no quedan pérdidas previas pendientes, descuenta el uso histórico y aplica después un solo límite ordinario sobre el ingreso residual. Se corrigió una omisión del manifiesto antes de publicar; el paquete final pasó 3 comprobaciones obligatorias y 7 casos de motor/PDF. Evidencia: `COVID_LOSS_RESIDUAL.md` y `docs/stages/evidence/pr-2026-covid`. No certifica la preparación completa.

Actualización de presentación v189: aviso de consulta profesional únicamente para casos históricos de COVID. No amplía cálculos ni cobertura contributiva. Por decisión del propietario, esta excepción deja de ser prioridad para el lanzamiento. Evidencia: `docs/stages/evidence/pr-2026-covid-advice`.
