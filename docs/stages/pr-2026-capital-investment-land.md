# PR2026 — terreno vacante de inversión y base ajustada

Estado: implementado, verificado y publicado como versión228.

## Cobertura

La entrevista de capital existente admite seleccionar valores cotizados o terreno vacante no depreciable de inversión situado en Puerto Rico. No añade otra sección, no registra ventas financieras ni gastos nuevos y no modifica balances. Se conserva el tratamiento anterior por omisión para expedientes de valores sin el nuevo selector.

El terreno debe haber sido adquirido por compra y vendido íntegramente al contado, sin pagos diferidos, relevo de deuda, permuta, inventario, uso personal/alquiler/negocio, depreciación, donación, herencia, relacionados, exención, diferimiento ni régimen especial. Se requiere escritura/cierre con titular, fechas, bruto y gastos; documento de compra y expediente vigente de base. La base debe conciliar costo + costos de adquisición capitalizables + adiciones no depreciables − reducciones. Todas las cantidades deben confirmarse, sin reutilizar gastos/mantenimiento ya deducidos. La base no puede ser negativa y debe coincidir con la base certificada de la venta. El precio bruto no se convierte en ganancia.

La ganancia/pérdida pasa a las funciones existentes de capital corriente, compensación y comparación de tasas. El plazo continúa siendo corto hasta un año y largo más de un año, sin importar una regla federal. La tasa larga15% se compara con el resultado ordinario; no se aplica automáticamente. Una pérdida de inversión pasa a la compensación anual existente sin crear un gasto de consumo. Se permite una base de compra anterior a2025 porque sigue siendo pertinente a la venta2026; no se añade un módulo de eventos especiales históricos.

Cambiar tipo de activo borra aprobaciones y deja cantidades sin confirmar; cambiar documento de compra/base actualiza la versión vigente y elimina aprobaciones anteriores. Cambiar finca, fechas o escritura obliga a revisar evidencia de nuevo. Se reutilizan selectores de documentos, temas y MoneyFact existentes; versiones internas ocultas, sin pedirlas manualmente.

## Fuentes oficiales

Código de Rentas Internas revisado impreso28mayo2026, publicado https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf ; SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. Revisados1023.02(página63–64),1034.01(a)(1)–(5)(página203–204),1034.02(a),(b)(página211,218–219),1034.03y1034.04(a)(página219–220). Se distingue base de costo/ajustes de reglas especiales de reconocimiento. No se usa un formulario2025 como2026 ni se atribuye certificación/radicación.

## Pruebas previas al paquete

86casos aprobados:18nuevos inicialmente,65regresiones de capital corto, compensación corriente, tasas y SQLite existentes,2casos adicionales de terreno(ganancia larga alta y pérdida) y1SQLite de terreno con guardar/restaurar y documento de base modificado. Los25casos no seleccionados en la ejecución adicional fueron omitidos, no repetidos ni aprobados. TypeScript y ESLint dirigidos. No suite general/CI ni cuentas reales.

## Lo que no se presume cubierto

Edificios/residencias, bienes utilizados en alquiler o negocio, depreciación/recobro, préstamos, no residentes, retenciones especiales de venta, donaciones/herencias, exenciones/incentivos/diferimientos y venta a plazos necesitan desarrollo específico. La exclusión de estos supuestos es explícita; esta etapa no se presenta como cobertura total de bienes inmuebles. Otras coberturas contributivas siguen en el ledger; documentos482/CT2026 finales, redondeos y certificación no se dan por verificados.

## Empaquetado

Paquete definitivo pr-2026-capital-investment-land-b27ff307743a,27,648,598bytes, profundidad8. Mantiene fábricas ajenas y aliasSW; guard32 intacto. Un paquete preliminar se regeneró tras generalizar dos etiquetas del resultado; los intentos sobre ese preliminar fueron rechazados por la protección de identificadores nuevos. Se restablecieron únicamente los dos archivos generados no publicados desde la versión227 verificada y el paquete definitivo se creó desde esa base limpia. No se debilitó la protección ni se modificaron datos. Las verificaciones funcionales del artefacto se ejecutan solo sobre el paquete definitivo.

ArtefactoWeb3/3 y paquete5/5 aprobados después del paquete definitivo: cálculo de ganancia, reutilización de precio de venta financiero, documento vigente, PDF y callbacks reales del editor sobre la selección de activo/documento con fronteras visuales simuladas.94casos ejecutados antes deHTTP. TypeScript y ESLint dirigidos aprobados. Las pruebas aisladas no equivalen a pruebas autenticadas ni en dispositivos físicos.

## Publicación verificada

Fuente original79ca556617f5e5f67e51f6b5417812d858ae300c/GitHub5003e2f155b2ca1a6630ff65825ce55fc757ced8; mismo árbol7cacc3bfd129c0deafc4355cfbe6f1952ea12b48. Siteeebb99c8082912f94fa6a3c339758148d17719f8; versión228/appgver_fd79ea77ca4481918e5b12b45edcdf30; despliegueappgdep_6b1863c09d3c8191950efbac193dcf94 succeeded. HTTP36/36 aprobado con hashes y caché.95casos funcionales ejecutados, contando todos los seleccionados y las comprobaciones finales; ninguna repetición de los86casos previos. Contando conservadoramente las cinco invocaciones del empaquetador(incluidas rechazadas/cancelada),100/100; esos intentos no se presentan como casos funcionales aprobados. Sin CI/suite general ni cuentas reales o dispositivos físicos. Objetivo contributivo activo: todavía quedan coberturas internas.
