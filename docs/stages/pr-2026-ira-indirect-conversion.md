# PR2026 — conversión indirecta IRA con reinversión completa

Estado: implementada, verificada y publicada como versión220.

## Regla y alcance

Se admite el retiro de IRA deducible PR y su reinversión completa en otra IRA no deducible PR del mismo titular, ambos registrados en2026 y separados por un máximo de60 días. Sin retenciones, comisiones, herencia, prepago, elección preferencial ni ingresos financieros separados. El importe tributable y la base requieren certificación vigente. La proyección contributiva elimina únicamente sus referencias al retiro y la aportación y añade el ingreso tributable con importe financiero cero; nunca escribe en el historial financiero.

Se reutiliza el selector de modalidad de la entrevista existente en Negocio/Para el contable, sin nuevas pantallas ni botones. Se invalidan confirmaciones al cambiar las referencias. Las conversiones cualificadas no heredan la penalidad temprana ni el límite de un rollover por año. Esta modalidad no vuelve a pedir edad o desembolso a nombre de institución:1081.03(d)(4)(A)(ii) excluye1081.02(g). El rollover ordinario conserva sus controles anteriores.

## Fuentes oficiales

- Código de Rentas Internas PR, compilación vigente descargada de Hacienda: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf ; SHA256 2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. Revisión impresa28mayo2026.1081.02(d)(4)(A),1081.03(d)(4)(A) y(e)(1), páginas507,513 y516 impresas.
- Reglamento8299: https://hacienda.pr.gov/sites/default/files/8299.pdf ; SHA256 b2c1b39395bc81368d91a27b27dced936e98fd10a8fa0cb739a9ff80c1cf5221. Art1081.03(d)-2(b)(2),(c). La tasa especial de12.5% previa a julio2003 no se implementa para2026.

## Pruebas

62 ejecuciones antes de comprobar el paquete:24 integración directa/indirecta,1 SQLite real con retiro/aportación y copia/restauración,37 regresiones de evidencia/conversión directa/rollover. Todas aprobadas. TypeScript y ESLint dirigidos aprobados. Casos: día60, día61, fecha anterior/año incorrecto, versión cambiada, retiro ausente o importe distinto, cuenta incorrecta, retiro reutilizado y prueba directa contradictoria. El caso SQLite conserva disponible/restringido/total, no crea movimientos de ingreso ni gasto y sigue calculando al restaurar la copia.

El panel financiero registra la reinversión en efectivo como tal; la exclusión contributiva se hace en la revisión documentada. No se alteran fórmulas financieras ni registros existentes. No se certifica que toda aportación en efectivo sea deducible.

## Pendientes separados

Conversiones con retenciones/cargos, conversiones sin traslado a otra cuenta, elecciones y coordinación con intereses bancarios, y reinversiones que crucen el cierre anual requieren ampliar evidencia y conciliación. Sigue pendiente el resto del alcance contributivo interno. Formulario final482/CT2026, redondeos oficiales y certificación no se dan por verificados. Sin cuenta vacía no se ejecutaron pruebas autenticadas ni de dispositivos físicos.

Paquete final: pr-2026-ira-indirect-conversion-07ea75aa721b,27,263,149bytes, profundidad máxima8. ArtefactoWeb3/3 y paquete/cálculo/PDF3/3 aprobados.68 casos ejecutados de100 antes deHTTP; dos contrastes legales/arquitectura adicionales dejan margen conservador70/100. Un primer empaquetado no publicado fue sustituido para incluir el texto actualizado de validación; no se repitieron las pruebas de fuente.

## Publicación verificada

App6b5445d; Site9aed2f3486e0ccbbd1c3c4d327b45f6b11687101; versión220/appgver_c7b9d17d6fb08191a4eb69e25f293399; despliegueappgdep_6b184663194881918390c9b862b4e195 succeeded. HTTP36/36 con hashes/caché verificados.69 casos ejecutados; con los dos contrastes legales/arquitectura,71/100 conservador. No se probaron cuentas reales ni dispositivos físicos.
