# Integración de la revisión contributiva de Puerto Rico 2026

## Alcance real

La autorización del propietario ya existe. Se conecta la lógica comprobada al formulario existente de Preparar mi planilla, su guardado, fuentes y PDF. No se añade una planilla federal, una ruta paralela, una segunda base financiera ni movimientos por preparar deducciones. El estimador salarial anterior se conserva; cambiar de revisión no elimina sus hechos guardados.

Casos ordinarios conectados: ingreso y gastos por actividad revisada, ajustes de inventario/depreciación/pérdidas compatibles, pensiones ordinarias, exenciones, gastos médicos, deducciones personales compatibles, educación y principal estudiantil, IRA conciliada, columnas CO/separadas y créditos/pagos de elegibilidad ya comprobada. Un caso incompleto o fuera del alcance no obtiene un impuesto aparentando estar completo. Los créditos introducidos son hechos revisados, no elegibilidad automática de todos los créditos del Anejo CT.

## Integridad de IRA y fuentes

- Solo aportaciones referenciadas a transferencias reales del año contributivo. Balance inicial y rendimientos no se convierten en efectivo aportado.
- Reversiones se conservan como evidencia de invalidación. Los retiros requieren su tratamiento específico y no se deducen como aportaciones.
- Una certificación anual actual de la institución puede acreditar efectivo aportado antes de usar EduMoney. Reemplaza, no suma de nuevo, las transferencias de esa misma cuenta/año. No requiere inventar otra transferencia.
- La remuneración elegible no se presume por existir dinero disponible. Negocio individual y asignaciones comprobadas entre cónyuges se concilian con salarios y beneficios ajustados; pensiones, rentas y capital no se convierten automáticamente en remuneración IRA.
- La fuente se vuelve a leer dentro de la transacción de guardado. Un cambio desde la revisión rechaza el guardado sin modificar la entrevista ni su auditoría. La versión impide sobrescrituras concurrentes.
- La pantalla recibe cambios sin recargar el borrador. El PDF recibe la misma fuente y huella; una fuente ausente o desactualizada impide mostrar resultados verificados.
- Se reutilizan tablas, eventos de cambios y almacenamiento existentes, sin migración ni nueva retención de fotos.

## Pendientes que no son otra solicitud de autorización

1. No se identificó en la comprobación de fuentes oficiales el paquete final del 482/instrucciones ni parámetros CT **del año contributivo 2026**. Las publicaciones de febrero/abril de 2026 localizadas se refieren al año contributivo 2025. No se reutilizan para inventar importes de 2026.
2. Falta verificación oficial completa de precisión y orden de redondeo/SURI. Fracciones exactas no se redondean a una supuesta regla final.
3. Sigue habiendo desarrollo específico: CO con secundarios/múltiples pérdidas anteriores, coordinación de todos los casos especiales, distribuciones IRA, pensiones con recuperación de costo/suma global y otros casos especiales. La conciliación salarial y pagos anuales agrupados se completaron en el bloque documentado en `ANNUAL_SOURCE_RECONCILIATION.md`. No se atribuyen estos pendientes a la ausencia del formulario.
4. Puntos hipotecarios con meses parciales y aceleración por saldo/refinanciamiento requieren una regla puertorriqueña verificada. No se copia un método federal.
5. Los formularios oficiales, anexos especiales, elegibilidad automática de todos los créditos y radicación/certificación completa no se anuncian como terminados.
6. No hay una cuenta de prueba vacía designada ni un recorrido autenticado/QA de dispositivos físicos comprobado en este bloque. Las pruebas de componentes, SQLite y artefacto no equivalen a esa validación.

## Verificación por bloque

Bloque anterior de coordinación: 98 ejecuciones Vitest aprobadas + 2 comprobaciones documentales, cerrado en 100 conservadores. No se repite.

Bloque independiente de integración:
- 25 pruebas nuevas SQLite/fuentes/certificados/entrevista/PDF aprobadas.
- 56 regresiones de IRA, respaldo y anejos aprobadas (no 52, el resultado real es 56).
- 3 pruebas dirigidas de retenciones por documento y núcleo pendiente aprobadas; otras 25 omitidas por filtro, no contadas otra vez.
- 2 pruebas de componentes de selección/preservación de borrador aprobadas. Renderizado de componentes, no navegador ni dispositivos.
- 1 intento inicial de descubrimiento de pruebas `.tsx` sin casos ejecutados se cuenta conservadoramente; se corrigió a `.test.ts` sin cambiar la configuración global.
- 2 comprobaciones documentales oficiales y 1 comprobación de compilación/dependencias se cuentan conservadoramente.

Subtotal conservador previo al empaquetado: **90**; reserva de 1 empaquetado + 3 verificaciones obligatorias del artefacto + 4 recorridos del motor/PDF empaquetado + 1 comprobación de entrega HTTP = **99 como máximo si todos se ejecutan una vez**. Registrar resultados reales en evidencia, sin reiniciar el contador.

TypeScript y ESLint requeridos se registran por separado. No se ejecuta la suite completa ni `npm run check`. La deuda general de lint anterior (116 errores/41 avisos) no se presenta como corregida por un lint dirigido.

Fuentes de la nueva comprobación: https://hacienda.pr.gov/documentos/2025-planilla-de-contribucion-sobre-ingresos-de-individuos-para-propositos-informativos-no-utilice-para-rendir-individual-income-tax-return-information-purposes ; https://hacienda.pr.gov/node/4999 ; https://hacienda.pr.gov/sites/default/files/publicaciones/2026/02/bi_ri_26-01_ajuste_por_inflacion_al_credito_por_trabajo_para_el_ano_2025_signed.pdf . No se enviaron datos financieros personales.
