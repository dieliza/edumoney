# PR2026: comparación de tasas para valores a largo plazo

Se amplía la misma entrevista de ventas de valores publicada en209. No hay nueva navegación, movimiento financiero, esquema ni pantalla. Los borradores previos sin campo de tratamiento conservan corto plazo y pueden editar ese selector. SoloPuertoRico: no se prepara planilla federal.

## Fuentes y método

Código oficial según enmendado, revisión impresa28 mayo2026, consultado8 diciembre2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA256:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.

1023.02:15% para largo plazo posterior a30 junio2014, o tasas normales si más beneficiosas.1034.01(a): más de un año; el aniversario exacto sigue siendo corto plazo.1033.20/1032.01: si los ingresos preferenciales alcanzan20,000USD, atribuir proporcionalmente las deducciones de1033.15.1021.01(c): reducción92/95 solo al componente normal.1021.02(a)(2),(3): conservar base alterna revisada separadamente y comparar con obligación regular, incluidas tasas especiales.1021.03(a)(3)(B)/1061.01(b)(2)(B): ganancias pasivas por mitad y comparación independiente por cónyuge en cómputo opcional/separado.

Se compara toda la contribución normal con la suma del componente normal y15% sobre el neto preferencial; no se aplica15% automáticamente a cualquier precio de venta. Se conserva el máximo con la contribución básica alterna revisada. Las exenciones personales/dependientes y veteranos se aplican al componente normal; no se inventa su traslado al preferencial. Las aportacionesIRA siguen limitadas por remuneración elegible, sin incluir capital.

Instrucciones2025 A2 se leyeron solo como corroboración, no como formulario2026 ni regla de redondeo2026: si hay deducción y el porcentaje de atribución desde20,000USD no es un porcentaje entero exacto, el caso queda pendiente de la regla oficial. Tampoco se convierten fracciones de centavo en importes redondeados arbitrariamente. Sin deducciones no se necesita esa atribución. Las deducciones especiales/otros créditos que requieren coordinación permanecen pendientes explícitos; no se omiten para producir un total.

## Integración y protección

Se reutilizan documento/lote/versiones, base, gastos, conciliación de ingresos existentes e informativas de209. La vista contributiva certifica ganancia y porción a largo plazo. No se modifica el ingreso financiero ni el efectivo. Con cónyuges, cada columna selecciona la tasa más beneficiosa con sus ingresos, deducciones y base alterna; no se usa la tabla del hogar para ambos.

Continúan pendientes de desarrollo interno pérdidas/arrastres y su compensación completa, bases especiales, inmuebles, combinaciones de negocio y coordinación de deducciones/créditos especiales. También siguen pendientes regímenes finales/electivosIRA y conversiones. No atribuir estos faltantes al formulario482. No se han ampliado eventos especiales anteriores a2025.

## Validación del bloque

41 ejecuciones iniciales(40 aprobaron;1 falló por fixture de liquidación que omitía retenciones de pensión existentes),1 repetición corregida con evidencia y pagos completos,2 pruebas por cónyuges y37 regresiones/SQLite:82 ejecuciones de código, incluida1 comprobación adicional de periodos mixtos. La corrección del fixture no cambió fórmulas para lograr el resultado. El respaldo conserva revisión de largo plazo y un solo ingreso financiero por venta. TypeScript yESLint dirigido finales aprobados. Cuatro comprobaciones coherentes de fuentes y82 ejecuciones consumen86/100; se reservan1 empaquetado,3 verificaciones obligatorias,4 escenarios del paquete y1HTTP para95/100. Sin suite general niCI.

Sin cuenta vacía designada no hay QA autenticada ni dispositivos físicos.482 final2026,CT2026,redondeos y certificación permanecen sin verificación completa. La salida es una revisión no radicada, no una certificación ni radicación oficial. Pendiente registrar paquete y entrega reales.

Paquete final:pr-2026-capital-preference-1fd5c913487a,26,877,634bytes; módulos ajenos preservados y profundidad máxima8. Tres comprobaciones obligatorias y cuatro escenarios empaquetados aprobaron: comparación preferencial beneficiosa, tasas normales más beneficiosas, porcentaje no verificable pendiente yPDF no radicado. Conteo conservador94/100 antes deHTTP; pendiente confirmar versión publicada.

Entrega confirmada:versión210, deploymentappgdep_6b1816d952048191aeceee9407ca58f0 succeeded;36 recursosHTTP coinciden conSHA256 y HTML/SW revalidables. App2f56bd3; Site7710f2e5603d65980e2ec569ae36d7012bbc236f. Conteo final95/100. El objetivo sigue activo para pérdidas/arrastres, otras coordinaciones y tratamientosIRA pendientes; no se solicita otro permiso.
