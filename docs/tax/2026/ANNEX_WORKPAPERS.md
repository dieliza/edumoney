# Anejos 2026: conexión y pruebas de laboratorio

3 de diciembre de 2026. Rama `feat/pr-2026-tax-completion`. No activa reglas ni modifica cuentas reales. No se publicó una versión Web: los tres módulos nuevos son funciones puras de laboratorio, sin importación desde rutas, servicios de escritura ni PDF oficiales. La preparación guiada existente conserva su comportamiento.

## Implementado

- `pr-2026-annex-workpaper.ts`: recibe el `TaxSnapshot` existente, clasificaciones por actividad con versión y decisiones de deducibilidad con el sello existente `deductionApprovalStamp`. Separa salarios y actividades J/K/L/M/N. Conecta ingresos brutos, gastos revisados y retenciones reales; no utiliza depósitos netos como bruto. Conserva las pérdidas operacionales sin convertirlas automáticamente en pérdidas deducibles.
- Ignora transferencias internas, préstamos, registros eliminados y otros años. Detecta duplicados, fechas imposibles, revisiones obsoletas y asignaciones ambiguas. Los gastos mixtos necesitan proporción y explicación; no redondea fracciones de centavo sin una política verificada.
- Concilia informativas contra movimientos y versiones. No suma sus importes como nuevos ingresos. Detecta discrepancias, documentos cambiados/ausentes y vínculos repetidos o desactualizados. Una informativa corregida reemplaza la anterior para esta conciliación.
- `pr-2026-deduction-workpaper.ts`: conecta las funciones candidatas existentes de gastos médicos, exenciones personales/dependientes/veteranos e IRA PR. Agrupa aportaciones por persona antes del límite, separando saldo inicial y cuentas no deducibles. Retiros, devoluciones y correcciones requieren revisión explícita. Una incidencia impide presentar una suma IRA parcial como deducción total. No calcula un ahorro contributivo equivalente a la deducción.
- `pr-2026-preparation.ts`: conecta esas hojas con el núcleo regular/CBA candidato. Exige AGI y otras deducciones revisadas, coherencia con la base médica y confirmación explícita de la base bruta. Nunca deriva AGI del simple neto operacional. Los datos desconocidos bloquean el cálculo. No escoge redondeo oficial. Retenciones se presentan para revisión; no se restan automáticamente de un impuesto incompleto para fabricar saldo final o reintegro.

## Caso independiente controlado

Salario bruto 30,000; IRA PR elegible 1,500; exención personal 3,500; sin otras deducciones; AGI revisado 30,000. Base candidata: 25,000. Tabla regular: 1,120; factor candidato 92%: 1,030.40. Retenciones registradas: 2,000, conservadas por separado. No se afirma reintegro de 969.60 porque faltan créditos, pagos, redondeo, alcance y verificación final. Este ejemplo verifica conexiones y aritmética; no acredita equivalencia con SURI ni aprobación de las reglas.

## Pendientes separados de lo implementado

| Área | Estado real |
| --- | --- |
| A/A1 | Médicos, IRA y exenciones conectados como candidatos. Restan otras deducciones, elegibilidad completa y restricciones combinadas/conyugales. |
| B/B2 | Retenciones reales recopiladas y conciliadas. Restan asignación oficial de pagos, créditos, límites y recuperaciones. |
| C | El núcleo requiere créditos extranjeros revisados por separado; no calcula sus límites. |
| CT | No calcula 2026 ni importa parámetros de 2025; faltan parámetros oficiales verificados. |
| H/IE | Restan tratamiento y elegibilidad completos de pensiones, ingresos exentos y excepciones. |
| J–N | Conexión y neto operacional por actividad implementados. Restan inventario/costo de ventas, depreciación, ajustes y pérdidas contributivas específicas. |
| O/P/X y casos especiales | Restan aplicabilidad y reglas específicas. No se simulan como cero. |
| Formularios | Restan documentos finales verificados de 2026, mapeo de renglones y redondeo. |
| Producto Web | No se activaron candidatos. Restan revisión de alcance, aprobación del propietario y recorridos completos con cuenta de prueba vacía. |

Estas limitaciones no se atribuyen únicamente a Hacienda: varias son trabajo de implementación pendiente. No declarar terminados los anejos por tener hojas operacionales.

## Verificación y presupuesto

Máximo autorizado: 100 escenarios en este bloque, incluidas repeticiones. Ejecutados **99**, todos aprobados:

1. 66: conexión inicial de anejos, núcleo 2026 existente, cinco expedientes anuales y regresiones 482/2025.
2. 6: deducciones/exenciones/IRA por persona.
3. 19: repetición del archivo de anejos tras reforzar conciliación, con cuatro escenarios nuevos de edición, eliminación, pérdida y fuentes/informativas corregidas.
4. 4: integración controlada de ingresos, deducciones, exenciones y núcleo.
5. 4: repetición de esa integración tras completar el tipado de sus expedientes ficticios.

No ejecutar más suites generales ni disparar CI fuera del presupuesto. No se hicieron recorridos de navegador, iPhone/iPad ni pruebas con usuarios reales. No hay cambio de interfaz que se pueda certificar visualmente.

TypeScript y ESLint de los seis archivos nuevos verificados por separado; ambos aprobados. `npm run lint` general detectó 116 errores y 41 advertencias en archivos ajenos a este cambio (evidencias y empaquetadores, variables globales Deno/Buffer/__dirname e imports de archivos no copiados). No se corrigieron archivos de otros bloques para ocultar esta limitación.

Avance posterior de inventario/depreciación/pérdidas y créditos/pagos: ver `BUSINESS_RULES_PROGRESS.md`. La tabla anterior registra el alcance de este primer bloque; el nuevo informe detalla qué pendientes ya se adelantaron y cuáles continúan.
