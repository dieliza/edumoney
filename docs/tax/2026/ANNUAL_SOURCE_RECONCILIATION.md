# Conciliación de nómina, certificaciones anuales y pensiones con negocios

Continuación de la autorización del propietario, sin pedir otra orden. Este es un bloque distinto del de integración/entrega v184 (cerrado con 99 casos conservadores): se atienden bases tributables de nómina y evidencia anual agrupada, no se repiten las suites anteriores para consumir otro cupo.

## Cambios

- Se distingue el bruto financiero del salario tributable transcrito del encasillado 11. La vista del cálculo concilia informativa, documentos, versiones, pagos y retenciones. No modifica bruto/neto del libro ni sus balances. No reparte una cifra anual entre talonarios mediante porcentajes inventados: requiere importes tributables comprobados de cada pago.
- Si el registro ya contiene salario tributable, no se vuelve a descontar retiro. La diferencia de bruto/exclusiones se explica y concilia, no se crea una nueva deducción. No se implementa una planilla federal ni se infieren exclusiones por una etiqueta bancaria.
- Una misma certificación anual puede respaldar varios pagos reales de una deducción. Todos deben ser actuales, del año y no reutilizados en otra reclamación. Se compara el importe reclamado con su suma, sin insertar un gasto anual ficticio. Principal e intereses estudiantiles compartidos siguen limitados por el efectivo pagado; también se protege cada pago adicional contra doble uso en negocio/deducción personal.
- La misma evidencia sirve al reclamante correcto en separada; no duplica una residencia ni sus pagos entre cónyuges.
- Se conecta la remuneración de IRA conjunta ordinaria a los titulares de los comprobantes salariales y, cuando aplica, a los negocios atribuidos. El total escrito por el usuario no sustituye esos límites por persona. Se muestran efectivo aportado y deducción permitida por separado, sin llamar ahorro contributivo a la deducción.
- Negocios y pensiones ordinarias pueden coexistir en CO/separada. La pensión se exime una vez por participante, se suma solo su parte tributable y conserva sus retenciones. Ni las pérdidas de negocio ni la remuneración IRA se confunden con pensiones.
- Se conserva el formulario existente, sus controles de guardado/PDF y componentes de temas. No hay tablas nuevas, migraciones ni transferencias financieras.

## Evidencia y límites

La regla de no deducir otra vez retiro ya excluido del encasillado 11 consta expresamente en el punto 10 de las instrucciones publicadas para 2025: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . Se usa como contraste de conciliación/documentación, **no** como tabla, límites, formularios ni instrucciones finales oficiales de 2026. No se añade una nueva tasa o deducción legal mediante este adaptador.

Se mantienen pendientes la publicación/verificación del paquete final 482/CT 2026 y redondeos oficiales, elegibilidad automática de créditos y casos de alcance especial. Se reduce trabajo pendiente de programación; no se atribuye a Hacienda la programación restante. No se anuncian radicación, certificación completa ni resultados oficiales de SURI. No hay prueba autenticada ni de dispositivos físicos designados.

## Conteo del bloque

89 ejecuciones Vitest aprobadas: 18 de fuentes anuales, 51 regresiones A/hipoteca separada, 3 pruebas dirigidas de agrupación y titularidad, 4 recorridos existentes del evaluador/PDF, 2 de componentes, 6 combinaciones negocio/pensión, 3 IRA conjunta y 2 de presentación de aportaciones/deducción. Casos omitidos por filtros no se cuentan como aprobados. Se cuenta conservadoramente un contraste documental (90).

Se cuenta un primer intento de empaquetado detenido antes de modificar el Site por un manifiesto desactualizado (faltaba un import recién añadido). Se regeneró el manifiesto desde la fuente. Reserva restante: empaquetado con preservación de fábricas (1), validación obligatoria del artefacto (3), cuatro recorridos relevantes del motor/PDF empaquetado (4), entrega HTTP (1): **máximo 100 con ese intento incluido**. Se omite el escenario repetido de estimadores salariales antiguos, cuyas fábricas quedan protegidas, para conservar el límite. La generación normal del manifiesto/compilación es parte del empaquetado, no una ejecución separada de pruebas. No ejecutar más casos después de consumir la reserva. TypeScript y lint se registran aparte.
