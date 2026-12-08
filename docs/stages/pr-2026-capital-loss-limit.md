# PR2026: límite del exceso corriente de capital

Se amplía la misma revisión de valores de209–211. Se calcula el exceso corriente para individuos y conjunta ordinaria, sin nueva pantalla, transacción ni gasto financiero. Cómputo opcional/separado de cónyuges, arrastres y deducciones/créditos especiales conservan pendientes específicos hasta su coordinación.

## Fuente y cálculo

Código de Rentas Internas de Puerto Rico según enmendado, revisión impresa28 mayo2026, consultado8 diciembre2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA256:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.

1034.01(c)(2),(3): exceso de pérdidas corrientes limitado al menor de ingreso neto sin capital y1,000USD.1031.05/1031.04(15),(17): el neto incluye deducciones personales admitidas y exenciones; no es dinero disponible ni ingreso bruto.1033.15(a)(4): el cálculo sin capital recomputa su propio umbral médico; la deducción médica del resultado real utiliza elAGI posterior a la pérdida admitida. Se reutiliza candidateMedicalDeduction y la deducciónIRA ya conciliada, sin considerar capital como remuneración.

El motor calcula el neto sin capital, limita la pérdida por ese neto,1,000USD y el exceso real, concilia elAGI revisado y muestra pérdida admitida y pérdida corriente no deducida. Esta última se identifica para seguimiento de arrastre, sin afirmar que ya haya sido aplicada a otro año. Las bases alternas conservan su revisión separada; no se les resta automáticamente la pérdida regular. No se traslada la limitación conjunta a columnas de cónyuges sin verificar su tratamiento específico.

Ejemplos controlados: ingreso sin capital15,000USD, exención3,500USD, exceso3,000USD =>deducción1,000USD y pendiente2,000USD. Con ingreso4,000USD y esa exención =>deducción500USD. Si las exenciones consumen el ingreso =>deducción0. Con gastos médicos se calcula primero el neto sin capital con su umbral correspondiente, evitando usar erróneamente el umbral posterior a la pérdida.

Las instrucciones2025D línea36 se consultaron únicamente como corroboración de la presentación del neto negativo, no como formulario ni mapeo2026. No se atribuye aprobación o radicación oficial. Las fracciones de centavo que necesitan redondeo oficial continúan pendientes; ninguna guarda se elimina para producir un importe.

## Integridad y validación

La fuente de pérdida es la compensación anual comprobada de211, vinculada al agregado de efectivo0 y a sus lotes/versiones. El exceso se verifica de nuevo contra la suma de ganancias realizadas. No se permite introducir manualmente otro límite ni fuente escondida en la entrevista. ElAGI debe conciliar; unAGI anterior o con doble descuento no se acepta. Guardado y respaldo mantienen intactos importes, bruto financiero y balances; la deducción no es un gasto financiero.

80 ejecuciones de código:12 iniciales(11 aprobaron;1 fixture esperaba un importe fraccionario que la guarda de redondeo rechazó correctamente),3 ejecuciones dirigidas(2 repeticiones/ajustes de casos y1 conjunta),2 casos adicionales de ingreso bajo y63 regresiones/SQLite. Se corrigió el fixture a un caso exacto, manteniendo la guarda. También se ajustó la prueba aritmética deIRA a un escenario dentro del límite legal. Las verificaciones finales aprobaron. TypeScript yESLint dirigido aprobados; sin suite general niCI.

Cuatro comprobaciones coherentes de fuente y80 ejecuciones consumen84/100. Se reservan1 pack,3 comprobaciones obligatorias,4 escenarios empaquetados y1HTTP:93/100. No se utilizan cuentas reales ni hayQA autenticada/dispositivos físicos sin cuenta vacía designada. Se preservaPWA y actualización manual segura. El objetivo sigue activo: restan arrastres, tratamiento por cónyuge y otros desarrollos internos, además de482 final2026/CT2026/redondeos/certificación sin verificación íntegra.

Paquete final:pr-2026-capital-loss-limit-dbf9232bc78f,26,883,771bytes, profundidad8. Módulos ajenos, aliasSW y servidor preservados. Tres comprobaciones obligatorias y cuatro escenarios del paquete aprobaron: límite legal y remanente, neto bajo, rechazo deAGI no conciliado yPDF no radicado. Conteo92/100 antes deHTTP. Pendiente registrar entrega real.

Entrega confirmada:versión212, deploymentappgdep_6b181e8d69ec8191abbfbc4d3b57a0c5 succeeded;36 recursosHTTP coinciden conSHA256 y HTML/SW revalidables. Appb7c69d6; Sited639732bffb79561ceddc2eda61330359a33e96d. Total93/100. El objetivo continúa activo para coordinación por cónyuge, arrastres y otros desarrollos internos, sin pedir otro permiso.
