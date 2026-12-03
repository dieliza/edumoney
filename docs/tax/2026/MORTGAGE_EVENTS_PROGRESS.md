# Refinanciaciones, cancelaciones y períodos parciales — PR 2026

3 de diciembre de 2026. Continuación de ce23abf, rama feat/pr-2026-tax-completion. Se completa la revisión de eventos e interés ordinario documentado, no una regla universal para deducir puntos pendientes. Solo Puerto Rico; sin planilla federal, activación de reglas ni cambios a Web v182.

## Resultado de la investigación

El Código preservado de Hacienda, 1033.15(a)(1)(A),(C),(D), pp. 170–172, contempla préstamos garantizados para refinanciamiento de residencia cualificada. Las instrucciones oficiales 2025, revisión impresa 1-abr-2026, pp. 24–25, contemplan interés hipotecario y prorrateo de puntos financiados durante el préstamo. La herramienta Web no pudo recuperar ese PDF en este bloque; se descargó la misma URL oficial con curl y se extrajo el texto. SHA y uso constan en docs/stages/evidence/pr-2026-mortgage-events/sources.json.

Fuentes:
- https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf (compilación preservada, revisión impresa 28-may-2026).
- https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf (contraste de instrucciones, no casillas 2026).
- https://hacienda.pr.gov/publicaciones/determinacion-administrativa-num-16-14 (9-nov-2016): diferencia refinanciamiento/pago de condonación y otras situaciones; no se implementan sus exclusiones o cómputos de condonación por inferencia.

En las fuentes consultadas NO se verificó una regla general de Puerto Rico para acelerar todos los puntos sin amortizar al cancelar/refinanciar, ni una convención universal de meses parciales. Eso no afirma que Hacienda carezca de más orientación; identifica una validación pendiente. No se importan reglas federales por analogía ni se permite un override de elegibilidad por marcar un documento como revisado.

## Implementación

### Interés ordinario de refinanciamiento o préstamo cancelado

loanEventReview identifica el préstamo actual, el relacionado, la dirección del refinanciamiento, fecha de 2026 y comprobante de cierre vigente. Exige revisión de garantía/uso cualificado, separación del interés anual de principal/cargos, ausencia revisada de componentes cash-out/uso mixto y de condonación u otro evento especial. Si falta esa revisión, el cálculo queda pendiente; no se supone que el efecto contributivo sea cero.

Se admiten los certificados de interés independientes del préstamo anterior y nuevo en el mismo evento. Para compartir evidencia de cierre, sus identidades deben ser recíprocas y coincidir fecha, dirección y versión del documento. No se permite reutilizar un cierre para préstamos no relacionados o una cadena no revisada. Los importes financieros siguen proviniendo de pagos/certificados existentes y pasan por el límite hipotecario común correspondiente.

No se deduce principal, se transforma el cierre en gasto ni se crea ingreso al refinanciar. Tampoco se modifican balances, deuda o transacciones. Si un evento afecta puntos, el motor bloquea el tratamiento hasta verificar la regla; una marca previa de calendario mensual sin eventos no puede ocultar un refinanciamiento/cancelación conocido.

### Períodos parciales

partialPeriodReview permite conservar el intervalo documentado y el importe anual que certifica la institución, con identidad/año y versión del soporte. Se comprueban fechas, superposición con 2026 y que la asignación no exceda los puntos originales. Ese importe se devuelve únicamente como documentedPartialAllocation (evidencia); points permanece en cero y existe un pendiente explícito de método contributivo sin verificar. La preparación no lo utiliza como una deducción aprobada ni emite un cálculo final.

No se inventa una fórmula por días, no se redondea un mes parcial a uno completo y no se sustituye el método mensual por un importe manual. La prueba de documento no equivale a validación de una regla contributiva. Calendario mensual y revisión parcial no pueden coexistir como dos métodos seleccionados silenciosamente.

### Integración

Se reutilizan el Anejo A, las modalidades CO/separada y los controles de evidencia existentes. En separada, el interés anterior/nuevo sigue al reclamante de la residencia; en CO mantiene su reparto compartido. No se duplican pantallas, botones, documentos financieros o registros. Las versiones candidatas son personal-A.3, separate-mortgage.3 y married.4, pendientes de aprobación antes de cálculos reales.

## Ejemplos comprobados

- Interés ordinario revisado de refinanciación $8,000, AGI $50,000 y exención individual $3,500: base $38,500; tabla candidata $3,010 × 92% = $2,769.20, sin deducir el principal de la deuda nueva ni cargos de cierre.
- Certificado préstamo anterior $4,000 y nuevo $8,000, relacionados correctamente: interés total $12,000 antes del límite. CO distribuye $6,000 por columna; separada mantiene la deducción con el reclamante y su límite propio. No son dos gastos nuevos.
- Asignación institucional de período parcial $191.78: se conserva como evidencia, no como deducción elegible. Puntos asociados a refinanciación/cancelación: pendientes, sin aceleración automática.

## Pruebas

85 ejecuciones Vitest, todas aprobadas: 80 iniciales (24 nuevas, 31 de puntos/no deudores, 19 de Anejo A y seis de 482 2025); cinco dirigidas (dos nuevas de integración CO/separada y tres repeticiones de relaciones de préstamos). Son 82 casos distintos aprobados: 26 nuevos y 56 regresiones.

Se reserva un total conservador de 91 escenarios considerando comprobaciones y disponibilidad de fuentes, recuperación alternativa del PDF, aislamiento de imports y una variación adicional de datos inválidos. No se ejecutó suite general ni CI. Una primera revisión de TypeScript detectó falta de estrechamiento del tipo de un evento opcional; se corrigió expresamente y la revisión final debe quedar aprobada. Estado final en execution.json. Lint general conserva deuda previa. No se ejecutaron navegador, cuenta real ni dispositivos físicos.

## Pendientes y siguiente trabajo

La deducción de puntos en meses parciales, refinanciaciones o pagos anticipados sigue bloqueada hasta verificar el método PR aplicable. Este bloqueo no debe presentarse como función completada. El pendiente queda documentado para revisarlo junto con la investigación mensual existente; no se crea otra tarea automática ni se investiga toda jurisdicción.

El siguiente conjunto implementable es la atribución de actividades de negocio y sus ajustes entre cónyuges, junto con créditos/pagos/retenciones finales aún pendientes. Se mantienen documentos/mapeo final 2026, comparación independiente con resultados oficiales y aprobación exclusiva del propietario antes de activar reglas. No se declara completa ni certificada la planilla de 2026.
