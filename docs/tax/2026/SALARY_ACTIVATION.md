# Activación acotada: estimación salarial PR 2026

Autorización expresa del propietario en esta conversación: «corrige los errores y actívalo». No requiere otra aprobación para este alcance. **No equivale a completar ni activar todo el módulo contributivo.**

Se conecta la tabla, exención individual y ajuste gradual de 2026 comprobados en MARRIED_VALIDATION.md al formulario de cierre existente. No hay pantallas nuevas, tablas nuevas ni rediseño. Se reutiliza la persistencia cifrada, la revisión guardada y el PDF de revisión.

## Alcance publicado

Solo salarios ordinarios individuales de residente de PR todo el año, con respuestas afirmativas de alcance, importes y comprobantes seleccionados/confirmados. Se conserva la entrevista existente; no se presume que una pregunta sin contestar significa «no aplica». No se requiere CPA.

El cálculo presenta salario, retención informativa, exención, neto regular, tabla, ajuste gradual y contribución regular **antes de créditos**. No genera saldo para pagar/reintegrar, formulario 482 oficial, CT ni redondeo oficial. Si el resultado tiene fracciones de centavo, se conserva la razón exacta y el importe final queda pendiente. Los componentes de líneas 2025 no se usan en 2026; el PDF utiliza conceptos, no renglones 2025.

`PR_2026_READINESS.productionCalculation` queda activo solo con `productionScope=ordinary-individual-salary-before-credits`. La aprobación es limitada; los motores de negocios, IRA/otros anejos, CO/separada y liquidación siguen sin habilitarse para datos reales. Los candidatos conservan sus marcas de no activación.

## Error previo y trabajo restante

La comprobación anterior encontró que atribuir ganancias/pérdidas por cónyuge no completa 1033.01(b)(1). El bloqueo de coordinación matrimonial de pérdidas permanece: **no se ha completado esa corrección de cálculo ni se declara resuelta**. No se eliminó el control para aparentar una activación integral. Se requiere terminar su tratamiento específico, remuneración IRA propia, demás anejos y pagos/créditos, verificación oficial de formularios/redondeo y validación integral.

## Validación

67 ejecuciones Vitest aprobadas: 66 de activación salarial/2025/negocios/referencias y una dirigida de salvaguardas del núcleo (39 omitidas, no contadas como aprobadas). TypeScript y lint dirigido aprobados. Lint general conserva 116 errores y 41 advertencias anteriores.

El empaquetado debe preservar todos los módulos funcionales ajenos y el servidor; verificar ejecución del motor y PDF reales del paquete, efecto de dashboard, lector protegido, rutas PWA y service workers. La publicación y sus resultados se registran en docs/stages/evidence/pr-2026-salary. No se utilizaron cuentas reales ni se certifican recorridos autenticados o dispositivos físicos.

## Publicación confirmada

Web v183 desplegada con éxito. Entrega HTTP comprobada: los 36 recursos coinciden por SHA-256, HTML y service worker canónico revalidan sin caché. Aplicación `05efd5b`; Site `5d4c93c0b06bcc9ce3d71d514e7802347281322d`. Total conservador del bloque: 90 escenarios, incluidos repeticiones, comprobaciones de empaquetado y entrega; 67 casos Vitest aprobados. El fallo inicial del verificador PDF fue del cargador mínimo de prueba, corregido sin cambiar la aplicación para acomodarlo; la comprobación final pasó. Navegador autenticado y dispositivos físicos no verificados. La activación sigue siendo parcial, con los pendientes anteriores intactos.
