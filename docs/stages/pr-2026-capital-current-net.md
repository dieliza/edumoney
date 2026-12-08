# PR2026: compensación corriente de valores

Se amplía la misma entrevista de ventas y revisión de capital de209/210; no se crean pantallas ni movimientos financieros. Se permite compensar ganancias y pérdidas corrientes ordinarias de valores cotizados cuando el resultado anual no es negativo. El exceso deducible y los arrastres todavía requieren su cálculo específico y quedan pendientes explícitos.

## Fuente primaria

Código de Rentas Internas de Puerto Rico según enmendado, revisión impresa28 mayo2026, consultado8 diciembre2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA256:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.

1034.01(a)(6)–(9): netos corto/largo;1034.01(b)/1023.02: ganancia neta larga sobre pérdida neta corta antes de la comparación15%/normal.1034.01(c)(2): pérdida corriente contra ganancias y exceso con límite específico; este bloque no activa ese exceso.1033.17(g)/1034.07: no admitir pérdidas de ventas simuladas con adquisición, contrato u opción de valores sustancialmente idénticos en30 días antes/después. Se requiere revisión explícita de elegibilidad, ausencia de esas restricciones, relacionados, arrastres y regímenes especiales.1034.01(d)(3),(5),(6): siete años y límite90% de ganancias aplicable a arrastres, identificado para el siguiente trabajo; no se mezcla con pérdida corriente.

## Cálculo y trazabilidad

Cada lote mantiene documento/versión, fechas, bruto, gastos y base, con ganancia realizada con signo positivo o negativo. Se determinan netos corrientes corto y largo y se compensan entre sí. La pérdida corta reduce el neto preferencial largo antes de comparar tasas; la pérdida larga puede reducir ganancia corta sin crear preferencia inexistente. Neto anual negativo permanece pendiente. No hay compensación automática de pérdidas no admitidas, inmuebles, planes de retiro, negocios, decretos ni otras bases especiales.

Las ventas individuales quedan en la vista contributiva con bruto tributable0 y detalle realizado conservado; una sola vista anual de efectivo0 lleva el neto tributable. Las informativas se concilian primero por su bruto y efectivo originales, enlaces y documentos; solo después se proyectan al cálculo. Una informativa ajena no puede quedar conciliada por un enlace casual. Las pendientes siguen visibles. Esta transformación nunca se persiste en MoneyStore: el ingreso financiero original conserva su importe, bruto, historial y balance. La revisión yPDF muestran netos por categoría y neto integrado. Cónyuges conservan atribución50/50 y cálculo por columna.

## Validación

13 pruebas nuevas iniciales aprobaron: categorías, comparación de largo plazo, cero, exceso pendiente, elegibilidad, ingreso existente, informativa, duplicados y cónyuges.48 regresiones/SQLite(47 aprobaron;1 fixture de respaldo falló porque asignaba un documento vinculado a otra venta al lote sin ingreso) y1 repetición corregida con documento independiente aprobaron. Se conservó la guarda; no se debilitó para aprobar. Otra comprobación nueva verifica informativa ajena:1 aprobada. Total63 ejecuciones de código. TypeScript yESLint dirigidos finales aprobados.

Cuatro comprobaciones coherentes de fuente y63 ejecuciones consumen67/100. Se reservan1 pack,3 verificaciones obligatorias,4 escenarios empaquetados y1HTTP para76/100. Sin suite general niCI, sin cuentas reales ni QA autenticada/dispositivos físicos. Se conservaPWA y actualización manual segura. La salida sigue siendo revisión no radicada;482 final2026/CT2026/redondeos/certificación no están verificados íntegramente. El objetivo contributivo no está completo mientras resten exceso, arrastres y otros desarrollos internos.

Artefacto final:pr-2026-capital-current-net-08fb8a95efb5,26,880,070bytes, profundidad8 sin elevarguard32. Módulos ajenos y aliasSW preservados. Tres comprobaciones obligatorias y cuatro escenarios del paquete aprobaron(compensación corriente, pérdida corta contra largo plazo, exceso pendiente yPDF). Conteo75/100 antes del recorridoHTTP. Pendiente registrar entrega real.

Entrega confirmada:versión211, deploymentappgdep_6b181a3a34508191a5a3bc3a6269a3f1 succeeded;36 recursosHTTP coinciden conSHA256 y HTML/SW revalidables. Appa1516a5; Site30181992a0cda54144e14c9d3570c3b7aabff33f. Total76/100. El objetivo sigue activo para exceso, arrastres y otros desarrollos; no se pide otro permiso para continuar.
