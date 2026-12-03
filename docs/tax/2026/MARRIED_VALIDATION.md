# Comprobación de atribución entre cónyuges — PR 2026

Fecha: 3 de diciembre de 2026. Base revisada: `67bd97c`. Comprobación técnica/documental del alcance ordinario K/M, no certificación de SURI ni validación de toda la planilla. No se activó producción ni se publicó una versión Web.

## Fuentes oficiales comprobadas

Se volvieron a obtener por HTTPS los documentos completos, sin información de usuarios:

| Documento | Evidencia | Uso |
| --- | --- | --- |
| [Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf) | 9,237,051 bytes; SHA-256 `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`; revisión **impresa 28 de mayo de 2026** | 1021.01(a)(3),(b),(c), pp. 34–36; 1021.02(a)(1)(D), pp. 37–38; 1021.03, p. 43; 1033.01(b)(1), p. 143; 1033.14, pp. 166–167; 1033.18, pp. 195–196; 1061.01(b)(2)(B), p. 349. |
| [Instrucciones de individuos 2025](https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf) | 714,314 bytes; SHA-256 `9afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69`; portada 2025, Rev. 1 abr 26; texto extraído de esta descarga | Contraste conceptual de pérdidas, pp. 18 y 91, y atribución CO, pp. 47–49. No es el paquete de formularios 2026. |
| [Página oficial de formulario 482](https://hacienda.pr.gov/node/5770) | Apertura oficial: identifica **2025** y propósito informativo | No se convierte una fecha de radicación 2026 en año contributivo 2026. En la búsqueda realizada no se identificó el paquete final 482 de 2026; eso no prueba su inexistencia absoluta. |

La compilación revisada no permite afirmar por sí sola que se cubrieron todas las enmiendas posteriores a mayo. No se investigaron otras jurisdicciones ni preparación federal. Los errores intermitentes al abrir PDF con el buscador no impidieron obtener y contrastar los archivos por HTTPS.

## Resultado por control

| Control | Resultado | Límite |
| --- | --- | --- |
| Atribución de negocio ordinario a quien lo genera | Coincide con 1021.03(a)(3); identidad, versiones y comprobantes validados | No resuelve negocios compartidos, entidades conducto o tasas especiales. |
| Separada | 1061.01(b)(2)(B) remite a reglas CO pertinentes; columnas independientes | Conserva tratamiento hipotecario específico; no hay saldo conjunto. |
| Bruto y AGI distintos | Concilian por negocio; costos y ajustes no se descuentan dos veces | El alcance de elegibilidad de gastos sigue requiriendo las revisiones del motor. |
| Exención propia y tabla regular | Referencias manuales coinciden, incluidos umbrales | No es un mapeo oficial del 482 de 2026. |
| Ajuste gradual y factor de reducción | Referencias manuales coinciden | Fracciones conservadas; no se certifica un redondeo de SURI. |
| CBA | Aplica la mayor obligación por columna y exige base alternativa revisada | La base alternativa de estos casos es un dato revisado; esta prueba no demuestra que se genere automáticamente para todos los negocios. |
| Inventario, depreciación y conciliación | Regresiones aprobadas, titularidad y adquisición única | Se mantienen las exclusiones del motor original. |
| Pérdidas entre dos titulares | **Limitación encontrada y bloqueada** | Ver hallazgo siguiente; no están validadas para activación. |
| Transferencias internas/datos de usuarios | Fuera del ingreso contributivo; entradas sintéticas conservadas | Sin pruebas autenticadas ni dispositivos físicos. |

## Hallazgo y corrección

La implementación anterior limitaba las pérdidas por persona y podía presentar un resultado combinado sin resolver su coordinación matrimonial. La sección **1033.01(b)(1)** contiene una regla adicional de agrupación de negocios principales de ambos cónyuges para planillas conjuntas. No basta con atribuir ingreso individual bajo 1021.03 para dar por resuelta esa coordinación. El texto no se sustituye por la presunción de que una pérdida jamás puede afectar otra actividad del matrimonio.

Se añadió `married-business-cross-spouse-loss-coordination-review`: cuando existen negocios de los dos titulares y hay un resultado negativo o una pérdida anterior reclamada, el expediente queda pendiente, sin columnas/liquidación CO y sin AGI agregado utilizable. También se aplica cautelarmente en separada hasta comprobar el tratamiento específico; no se afirma que la regla conjunta sea idéntica para separada. Se conservan los resultados intermedios para diagnóstico y no se fabrican arrastres matrimoniales definitivos.

Los controles de salarios, titularidad y no duplicación siguen vigentes. **Esta corrección protege el cálculo; no completa todavía la programación de pérdidas entre cónyuges.** La versión de reglas matrimoniales es ahora `.6`.

## Referencias aritméticas independientes

Valores esperados escritos literalmente en `tests/pr-2026-married-reference.test.ts`, sin importar las constantes de tablas del motor para producirlos. Son comprobaciones manuales propias basadas en la norma, no resultados certificados por un tercero.

Sin deducciones/dependientes, cada titular aplica $3,500 de exención personal. El otro titular tiene bruto cero y no genera contribución:

| Bruto propio | Neto regular | Tabla regular | Ajuste gradual | Regular tras factor |
| ---: | ---: | ---: | ---: | ---: |
| $12,500 | $9,000 | $0 | $0 | $0 |
| $28,500 | $25,000 | $1,120 | $0 | $1,030.40 |
| $45,000 | $41,500 | $3,430 | $0 | $3,155.60 |
| $65,000 | $61,500 | $8,430 | $0 | $7,755.60 |
| $100,000 | $96,500 | $19,980 | $0 | $18,381.60 |
| $100,001 | $96,501 | $19,980.33 | $0 | $18,981.3135 |
| $503,500 | $500,000 | $153,135 | $0 | $145,478.25 |
| $503,501 | $500,001 | $153,135.33 | $0.05 | $145,478.611 |

Ejemplo de suma CO: $7,755.60 + $1,030.40 = $8,786.00; separada conserva esos importes sin sumarlos como saldo conjunto. CBA: con regular $1,223.60 y base alternativa **separadamente revisada** de $150,000, CBA de referencia $7,500 es mayor. Las fracciones anteriores no se redondean a saldo final.

## Pruebas y decisión

**86 ejecuciones Vitest, todas aprobadas**: 12 referencias/comprobaciones nuevas + 30 atribución de negocios + 34 modalidades existentes + 10 integración de negocios. No hubo repeticiones ni CI. Se mantiene el máximo de 100 por bloque.

TypeScript y lint dirigido aprobados. Lint general: deuda previa de 116 errores y 41 advertencias, sin diagnósticos en los archivos modificados. No se declara limpio todo el repositorio.

**Decisión:** comprobación aprobada para la atribución y aritmética del alcance ordinario sin coordinación de pérdidas; no validación integral ni autorización de activación. Antes de usar el módulo contributivo completo en producción faltan la coordinación de pérdidas detectada, remuneración elegible IRA del trabajo propio, demás actividades especiales, pagos/retenciones/créditos por modalidad, documentación/mapeo/redondeo 2026, comparación oficial integral y aprobación exclusiva del propietario. Siguen pendientes obligatorios los métodos hipotecarios de puntos en períodos parciales/cancelación/refinanciación. No se traslada al propietario la responsabilidad de comprobar cálculos técnicos.
