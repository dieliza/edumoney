# PR2026 — residencia principal: ganancia completamente excluida

Estado: implementado y verificado; publicación en curso.

## Alcance implementado

Se reutiliza la entrevista de capital y se añade una opción al selector de activo existente. Cubre una residencia personal en Puerto Rico adquirida por compra ordinaria, de propietario individual no casado, sin copropietarios, uso mixto, alquiler, negocio, depreciación, cooperativa, préstamo, permuta, plazos, donación/herencia, base sustituta ni regímenes especiales. Se exige una ganancia positiva totalmente cubierta por el límite de150,000USD: no se presenta la exclusión parcial ni el diferimiento por reinversión como terminados.

El titular debe tener60años o más en la fecha de venta. Se revisan fechas de posesión y uso principal continuos y se exige al menos3años dentro de los5anteriores a la venta. Este caso continuo no pretende cubrir la agregación de periodos discontinuos. Se requieren documentos vigentes de elegibilidad y elección escrita oportuna para esta venta, ausencia de una elección anterior en todo el historial y confirmación expresa de que el beneficio no cubre IRA diferida. El mismo titular no puede usar la elección en dos ventas revisadas del año.

El límite proviene del motor, no lo introduce el usuario. Se reutiliza el cálculo de base de costo ya implementado: costo+costos capitalizables+adiciones−reducciones debe coincidir con la base certificada. El terreno de inversión conserva sus requisitos específicos y su comportamiento anterior. Cambiar activo/documentos elimina aprobaciones, conserva cantidades sin confirmar y asigna las versiones vigentes automáticamente. No hay pantallas ni registros financieros nuevos.

La proyección contributiva reconoce cero ganancia tributable en este caso y muestra la ganancia excluida por separado. Mantiene el precio de venta financiero original, los balances y los historiales. No consume pérdidas de capital previas contra una ganancia exenta. No exime otras pensiones o distribucionesIRA. La selección salarial/pensional de las pruebas se ajusta porque una ganancia íntegramente excluida ya no es ingreso ordinario adicional; las fórmulas financieras/contributivas existentes permanecen intactas.

## Fuentes oficiales y límites legales

Código2026 https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf ; SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f, revisión impresa28mayo2026.1031.02(a)(16)(A),(B),(C),(D),páginas117–118;1034.02y1034.04(m),páginas218–219y234–236. La exclusión es una elección de uso único y el inciso(B) excluye expresamente las distribuciones1081.02(d)(6). La reinversión de vivienda tiene una ventana de2años antes/después, reducción de base y otras condiciones; no se presume aplicada ni se inventa un costo de una compra futura. Con una ganancia enteramente excluida no queda una ganancia residual para diferir. El reconocimiento IRA al disponer de vivienda permanece independiente y sus verificaciones anteriores siguen intactas.

## Ejecuciones de prueba antes del paquete

88ejecuciones:24casos nuevos distintos,2repeticiones y62regresiones (terreno, comparación de tasas, diferimientoIRA al disponer de vivienda y SQLite de capital). Dos comprobaciones iniciales detectaron datos de prueba inconsistentes: la fixture seguía declarando ingreso adicional tras excluir toda la ganancia. Se corrigieron esos datos y se repitieron únicamente los2casos afectados; quedaron aprobados.86comprobaciones distintas vigentes aprobadas antes del paquete. Incluyen conservación de pérdidas previas, distribuciónIRA separada que sigue tributando, guardar/restaurar, documento de elección cambiado, edad y periodos, elecciones repetidas, uso mixto, ganancia que excede el límite y pérdidas personales que requieren coordinación específica. No suite general/CI ni cuentas reales.

## Pendientes internos separados

Exclusión parcial, vivienda de cónyuges, periodos discontinuos, venta con deuda o plazos, reinversión y base de vivienda sustituta, otros regímenes, heredadas/cooperativas, pérdida personal y enlace automático con una disposiciónIRA de ganancia inmobiliaria tributable siguen como desarrollo interno. No se declaran dependencias externas.482/CT2026 finales, redondeos y certificación continúan sin verificación completa; no se atribuye preparación completa ni radicación.

Paquete pr-2026-capital-principal-residence-e4780c63144e,27,655,233bytes, profundidad8. Fábricas ajenas y aliasSW conservados; guard32 intacto. Se generó desde la versión228 limpia, sin superponer paquetes no publicados.

ArtefactoWeb3/3 y paquete5/5 aprobados después del empaquetado definitivo: exclusión y fuente inmutable, reutilización del precio de venta, elección vigente, PDF y callbacks reales de la entrevista con fronteras visuales simuladas.96ejecuciones antes deHTTP,94comprobaciones distintas vigentes aprobadas y2fallos iniciales de fixture ya corregidos y repetidos. TypeScript y ESLint dirigidos aprobados. No se presentan estas pruebas aisladas como recorridos autenticados ni en dispositivos físicos.
