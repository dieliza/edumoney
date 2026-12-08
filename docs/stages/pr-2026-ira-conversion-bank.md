# PR2026 — conversión IRA con retención bancaria ordinaria

Estado: implementada, verificada y publicada como versión221.

## Comportamiento

La entrevista existente admite una conversión directa o indirecta documentada con retención ordinaria por intereses bancarios elegibles, sin comisiones, exclusión al retener ni elección de tasa preferencial. Comprueba el neto trasladado y el débito correctivo IRA negativo contra el bruto certificado. No registra un ingreso financiero, ejecuta transferencias bancarias ni añade gastos. La retención se reconoce en una vista fiscal y se acredita una sola vez al liquidar; se reutiliza un pago manual exacto y se rechazan pagos duplicados/discrepantes.

La exclusión anual de100USD por titular se comparte entre distribuciones ordinarias y conversiones. Cada rama devuelve solamente su asignación; la base certificada se conserva separada y requiere confirmación explícita de que no contiene ya esa exclusión. No se impone otra penalidad de retiro temprano a una conversión cualificada. Se exige el mismo comprobante vigente y línea para la distribución y su retención. Los ajustes usados por distribuciones, elecciones o penalidades no pueden reutilizarse en conversiones. Las líneas de distribución no se pueden repetir entre ramas, incluso con una copia renombrada que tenga el mismo SHA.

El selector de tratamiento reutiliza los componentes y temas existentes dentro de la revisión contributiva de Negocio/Para el contable. Cambiar transferencia o comprobante elimina la prueba de retención anterior y deja sin verificar importes y confirmaciones. Cambiar el tratamiento no conserva aprobaciones anteriores. No se agregan pantallas ni rutas.

## Alcance que no se activa por este bloque

No admite retención genérica, contribución final/preferencial, comisiones, exclusión aplicada en origen, herencia ni prepago en la conversión. Cómputo opcional/separado con retención de conversión requiere coordinación específica y queda pendiente explícitamente. Continúan las demás modalidades ya publicadas sin retención. La revisión bancaria sin retención y las conversiones dentro de una misma cuenta o que cruzan años requieren ampliaciones posteriores.

## Fuentes

Fundamentos y SHA oficiales: `pr-2026-ira-indirect-conversion.md` y `pr-2026-ira-withholding-coordination-foundation.md`.1081.03(d)(4)(A)(i),(ii),(e),1081.02(d),1023.04,1031.02(a)(3)(K),1053.04(b). No se usa12.5% anterior a julio2003. No planilla federal. No se afirma que482/CT2026, redondeos finales o certificación estén verificados.

## Verificación de fuente

79 ejecuciones de casos antes de paquete/HTTP, contando fallos y repeticiones:

- 7 iniciales:5 pasaron y2 detectaron que la fixture arrastraba4000USD de retenciones de pensión sin sus pagos. Se corrigió solo la fixture para aislar el caso bancario.
- 1 diagnóstico seleccionado, fallido por la misma fixture; se retiró el texto temporal de diagnóstico.
- 7 repetidos aprobados tras corregirla.
- 12 integración conjunta y pagos aprobados.
- 7 guardas globales/reset aprobadas.
- 39 regresiones de conversión directa, indirecta y exclusión bancaria aprobadas.
- 1 SQLite con conversión, débito, copia/restauración y reversión aprobada. Conserva disponible, descuenta del restringido únicamente la retención registrada y no añade ingresos/gastos.
- 4 controles finales:3 aprobados;1 falló porque un campo informativo de valor cero se omite por diseño. La contribución cero y el reintegro eran correctos. Se cambió la aserción al campo de contribución calculada.
- 1 repetición seleccionada del caso totalmente excluido aprobada.

TypeScript y ESLint dirigidos aprobados. Ninguna suite general ni CI. Sin prueba autenticada o de dispositivos físicos: falta cuenta vacía designada. Los fallos de fixture/aserción no se publicaron. Presupuesto restante21 casos para paquete/HTTP y cualquier corrección justificada.

## Paquete verificado

pr-2026-ira-conversion-bank-ff9502aad6ae,27,267,561bytes, profundidad máxima8. Protegidas las fábricas ajenas y todos los aliasSW. Artefacto Web3/3 y cálculo/guardas/PDF del paquete3/3 aprobados.85/100 ejecuciones antes deHTTP. IDs nuevos67400 coordinación bancaria y67401 prueba de retención.

## Publicación

App99a2975; Site413a861b6c892e71990a1bfa1340bc857acaf63a; versión221/appgver_37a9e55c4c6081919e3b34f4e267598b; despliegueappgdep_6b184ab146b88191882b8801da0195da succeeded. HTTP36/36 aprobado con hashes y caché de index/SW.86/100 ejecuciones del bloque, incluidos fallos/repeticiones. No CI, pruebas autenticadas ni dispositivos físicos.
