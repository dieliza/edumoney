# Integración ordinaria de cónyuges, IRA, pensiones y liquidación — PR 2026

Autorización continua del propietario: terminar sin pedir otra orden por etapa. Este bloque se conserva en fuente; la Web sigue v183 hasta integrar/publicar el recorrido. No se modifica dinero ni se radica una planilla.

## Correcciones implementadas

- **Separada:** 1061.01(b)(2)(B) y 1021.03(a)(6), junto con 1033.01–02/1033.14, conservan principal y pérdidas de cada contribuyente. Se retiró el bloqueo cautelar indiscriminado: una pérdida de A no reduce el negocio de B ni salarios. Arrastre anterior ordinario de la misma actividad usa los límites/historia existentes.
- **CO, dos negocios principales únicos y sin pérdidas anteriores:** bajo 1033.01(b)(1) se agrupan los resultados principales. Con solo un principal por cónyuge, hay un destino único de absorción cuando uno pierde y otro gana. Pérdida $5,000 de A y beneficio $4,000 de B producen ingreso de negocios cero, absorción $4,000 y pérdida de origen sin absorber $1,000; no quedan $4,000 tributables ni se descuentan $5,000 del salario. No se afirma una deducción futura automática al conservar el origen del remanente.
- **IRA de trabajo propio:** 1033.15(a)(7)(B),(H) exige salario/ganancia ajustada de profesiones u ocupaciones. Se concilian titular, documento y versión, monto elegible revisado y límite por resultado ajustado de negocios. No se confunden ventas brutas, alquiler/capital, ingresos exentos ni ganancias absorbidas por pérdidas con remuneración elegible. El motor IRA existente aplica los topes; no se introducen topes manuales ni se calcula una planilla federal.
- **Pensiones ordinarias en CO/separada:** se reutiliza H/IE por participante y su edad; cada exención se aplica una vez sobre todas sus pagadurías. El neto gravable se atribuye a su titular y la retención sigue al comprobante. No convierte pensión en remuneración para IRA ni admite distribuciones extraordinarias por esta ruta.
- **Liquidación:** se atribuye retención por documento y persona. CO liquida la obligación conjunta una sola vez; separada conserva dos resultados sin juntar pagos ni reintegros. Se reutiliza B/B2 para importes de créditos ya elegibles/revisados. La huella del expediente impide reutilizar un cálculo después de editar fuentes; documentos vigentes/versionados, dueño de retención y evidencia única evitan sustituciones y duplicados. La huella se mantiene solo en el resultado privado del expediente y no se registra en evidencia pública.

## Fuentes oficiales

[Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf), revisión impresa 28 de mayo de 2026, hash `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`: 1021.03(a)(3),(6), 1031.02(a)(13), 1033.01(b)(1), 1033.02(a), 1033.14(b), 1033.15(a)(7)(B),(H) y 1061.01(b)(2)(B).

[Compilación reglamentaria](https://hacienda.pr.gov/sites/default/files/publicaciones/2026/07/compilacion_del_reglamento_del_codigo_de_rentas_internas_de_puerto_rico_de_2011_segun_enmendado_-_rev._13_jul_26.pdf), artículos 1033.15(a)(7)-1 y -2, pp. 171–172, contrapone remuneración ajustada propia/conjunta. Los topes monetarios históricos de esa compilación NO sustituyen la enmienda (H) vigente en el Código para años posteriores a 2024.

[Instrucciones 2025](https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf), pp. 18, 48, 80 y 91, y [contraste en inglés de 2022](https://hacienda.pr.gov/sites/default/files/inst_individuals_2022.pdf), pp. 65–67, confirman conceptos de titularidad y grupo principal. Son contraste histórico, sin usar formularios/topes/coordenadas de esos años como oficiales de 2026.

## Límites concretos

CO con varios negocios secundarios, elección de orden de absorción o pérdidas previas combinadas sigue requiriendo tratamiento específico; no se eligió un reparto arbitrario. Fuente faltante o elegibilidad sin revisar continúa pendiente. Créditos especiales no se vuelven automáticamente elegibles por poder sumar un importe revisado. No hay mapeo oficial de formularios, certificación ni radicación. La combinación negocios/pensiones en estas modalidades permanece fuera de la ruta ordinaria conjunta; no se mezclan silenciosamente.

## Verificación del bloque de motor

98 ejecuciones Vitest aprobadas, incluidas repeticiones: 10 iniciales IRA, 24 IRA/referencias, 48 coordinación/IRA/negocios, 6 liquidación, 6 pensiones y 4 regresiones dirigidas de modalidades. Máximo 100; se reservan conservadoramente dos contrastes documentales. No ejecutar más escenarios en este bloque ni suite general/CI. TypeScript y lint requeridos se registran aparte. No navegador autenticado ni dispositivos físicos. No datos reales.

El siguiente trabajo es la integración de la entrevista/persistencia/PDF existentes y sus comprobaciones propias; se continúa sin una confirmación adicional del propietario.
