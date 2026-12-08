# PR2026 — exclusión bancaria trimestral coordinada en IRA

Estado: implementada, verificada y publicada como versión223.

## Alcance

La conversión documentada admite ahora la exclusión efectivamente aplicada por el banco al retener. Requiere importe certificado, ausencia de comisiones y prueba vigente de la institución seleccionada y del trimestre completo. La retención debe coincidir exactamente con10% de los intereses elegibles menos la exclusión en origen; el neto y el débito IRA registrado siguen conciliándose. Una conversión pequeña íntegramente cubierta puede certificar cero retenido sin inventar débito ni crédito.

El coordinador trimestral único suma distribuciones ordinarias, distribuciones bancarias con elección y conversiones de cada titular/trimestre, más lo aplicado fuera de las operaciones revisadas. Rechaza sumar25USD por cada rama, documentos sustituidos/desactualizados, instituciones seleccionadas incompatibles y declaraciones externas contradictorias. La exclusión anual de100USD continúa siendo independiente y compartida: no se resta una segunda vez la parte ya aplicada al retener. La base de la cuenta sigue separada.

Cuando un pago tiene exclusión en origen cero y no existe prueba del trimestre completo, el coordinador no afirma conocer el uso externo ni el cupo restante: devuelve esos datos como desconocidos. No concede exclusiones ni registra operaciones financieras.

La prueba trimestral y sus componentes se reutilizan de la elección bancaria existente. Las distribuciones ordinarias pueden aportar esa prueba en el detalle de intereses; la elección existente conserva su prueba actual. La conversión la aporta dentro de la certificación bancaria existente. No se duplican preguntas de prueba en la elección. Comprobantes contradictorios entre ambas ubicaciones se rechazan.

Además, una prueba importada que declara a la vez que hubo retención y que no hubo retención ya no puede aprobarse. La interfaz nunca crea esa contradicción, pero el cálculo también la rechaza.

## Fuentes oficiales

Código2026 descargado previamente de Hacienda y sus SHA están en `pr-2026-ira-indirect-conversion.md`.1023.04(b)(1)(D),(E),(G), página66 impresa: institución/cuenta seleccionada y notificación a otras instituciones;25USD por trimestre desde2019 para la institución seleccionada; demás instituciones sobre intereses completos; tipos normales si no se ejerce la opción; vigencia de la opción hasta optar lo contrario.1031.02(a)(3)(K), páginas111–112, exclusión anual100USD e inclusión expresa de intereses elegibles distribuidos deIRA.1081.03(d)(4)(A),(e) y1081.02(d), tratamiento de conversión y retención. No se aplica régimen histórico12.5% ni se prepara planilla federal.

## Pruebas de fuente

76/100 ejecuciones antes de verificar el paquete, todas aprobadas:22 del coordinador,1 de contradicción importada,10 de integración,39 regresiones de elección bancaria y conversión sin retención,1 de conversión pequeña totalmente cubierta y1 SQLite/copia/restauración/reversión, más2 controles de cambio de selección. TypeScript y ESLint dirigidos aprobados. Se probaron límites individuales y combinados, bordes de trimestre, titularidad, importes/documentos inválidos y ausencia de mutación de fuente o ingresos/gastos nuevos.

No se hicieron pruebas autenticadas ni en dispositivos físicos, por falta de cuenta vacía designada. Sin CI ni suite general. Siguen pendientes preferencias de conversión, cómputo opcional/separado con retención, conversiones intracuenta/entre años y otras coberturas internas.482/CT2026, redondeos y certificación se mantienen separados como no completamente verificados.

Se corrigió además la transición de importe cero a una exclusión positiva: invalida la aprobación anterior de «sin exclusión», la ausencia de comisiones y la prueba trimestral. Confirmar el mismo importe conserva la revisión. El primer paquete no publicado se descartó y se recompiló desde222 con esta corrección; las pruebas de fuente no se repitieron sin motivo.

## Paquete final

pr-2026-ira-bank-quarter-coordination-54637c5a33ca,27,275,039bytes, profundidad máxima8; fábricas ajenas y aliasSW conservados. ArtefactoWeb3/3 y cálculo/guardas/PDF del paquete3/3 aprobados.82 casos ejecutados antes deHTTP,84/100 conservador incluyendo los dos empaquetados con comprobación de invariantes. Módulo nuevo67500.

## Publicación verificada

App0c35d6c; Site23334adabfb21c4928fb878740a30bfcb704bddc; versión223/appgver_a013c503420c81918e0b4be2987c2cb4; despliegueappgdep_6b184ffff1788191953e8d520e8b769a succeeded. HTTP36/36 con hashes y caché de index/SW.83 casos ejecutados y2 empaquetados comprobados:85/100 conservador. Todos aprobados; sin CI/suite general, cuentas reales ni dispositivos físicos.
