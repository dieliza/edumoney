# Arrastres ordinarios posteriores a 2020 · Puerto Rico 2026

Autorización del propietario: integrar en la entrevista existente, sin otra sección ni botones innecesarios. Se reutiliza el control de pérdidas y el listado de resultados/PDF. No se añaden movimientos financieros, tablas ni registros de pérdidas para años futuros.

## Cobertura implementada

- Varios orígenes **2021–2025** de la misma actividad. Original, utilizado y ajustes son hechos revisados; no son límites introducidos por el usuario.
- Se aplica un solo límite anual del motor al conjunto de esos orígenes: principal 90% de la base compatible; secundario hasta el ingreso de su propia actividad. No se repite el porcentaje para cada fila.
- Las pérdidas más antiguas se utilizan primero; se conserva el remanente por origen y vencimiento del motor. El ingreso actual proviene del cálculo existente, sin pedirlo repetidamente por cada año.
- Cada nuevo registro requiere documento/versiones vigentes, renglón de evidencia, revisión del historial intermedio y de que sea tratamiento ordinario sin alivios especiales. No se reutiliza el mismo renglón para negocios o cónyuges distintos.
- El registro único anterior se conserva compatible. Al revisarlo con el control existente se pueden convertir sus importes a filas por año, sin deducir ambos formatos. Una mezcla de registro único y lista se rechaza.
- En separada se mantiene titularidad. En CO se admiten arrastres secundarios ya conciliados con su propia actividad si no hay pérdida principal corriente que altere el orden; también un principal con arrastre si es el único negocio rentable, sin otra atribución que elegir. Otros cruces quedan pendientes, sin trasladar la pérdida de A al negocio de B por defecto.
- La revisión y el PDF existentes muestran importe utilizado y remanente por año. Una fuente desactualizada impide mostrar la deducción como calculada.

## Límites concretos

No se aplican por esta vía pérdidas de 2020, periodos anteriores a 2021, alivios COVID/retroarrastre, decretos, cambios de dueño, disposiciones de actividad ni repartos principales entre varias actividades/cónyuges que exijan reglas adicionales. La pantalla explica el intervalo y el motivo del pendiente. No se confunde esto con una planilla oficial completa.

## Evidencia normativa

Código publicado por Hacienda, revisión impresa 28 de mayo de 2026: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . Secciones 1033.01(b)(1), 1033.02(a), 1033.14(a)–(d), pp. 143–144 y 166–170. Salarios y pensiones quedan excluidos de este cómputo.

Contraste histórico: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf , instrucciones de pérdidas y negocios, pp. 87–91. La referencia histórica explica la separación de pérdidas previas, 2020 especial y posteriores; no se renombra como instrucciones oficiales 2026. Contraste de alivio especial: https://hacienda.pr.gov/sites/default/files/inst_individuos_2024_14_mar_25.pdf , p.85. Los casos de 2020 siguen pendientes y no reciben por suposición el tratamiento ordinario.

## Verificación del bloque

80 ejecuciones Vitest aprobadas (incluidas repeticiones): 16 iniciales de series, 56 regresiones de cónyuges/IRA/pensiones/componentes, 2 de principal CO inequívoco, 1 de reutilización de evidencia, 1 de base derivada y 2 de resultados y fuente desactualizada, más 2 regresiones de componentes tras hacer explícita la referencia de renglón. Pruebas omitidas por filtro no se suman como aprobadas. TypeScript y lint dirigido requeridos por separado; se corrigió un tipo del test de compatibilidad con el registro único antes de cerrar TypeScript.

Reserva conservadora: 3 contrastes documentales, 2 empaquetados/preservación (el segundo incorpora la referencia explícita de renglón), 6 comprobaciones obligatorias del artefacto, 6 del motor/PDF empaquetados y 1 de entrega HTTP: máximo previsto **98 de 100**, sin lanzar suite completa ni CI general. No navegador autenticado ni equipos físicos; no cuenta vacía de prueba designada.

Las seis comprobaciones del motor/PDF corresponden a las fábricas del cálculo verificadas antes del ajuste final de campos; esas fábricas se conservan idénticas en el segundo empaquetado. Se repite la comprobación obligatoria del artefacto tras el segundo empaquetado, sin repetir casos financieros innecesariamente.
