# PR2026 — integración de conversiones IRA directas

Estado: implementada, verificada y publicada como versión 219. Sigue pendiente el resto del alcance contributivo.

## Alcance

Conversión documentada de una IRA deducible PR a una no deducible PR del mismo titular, directamente entre instituciones, sin efectivo recibido, retenciones, cargos ni elecciones especiales. Reutiliza la transferencia atómica y el formulario existente. No ejecuta transferencias bancarias.

El cálculo reconoce solamente el importe tributable certificado, conserva la base certificada y excluye la conversión de aportaciones nuevas. La proyección contributiva es de solo lectura: el registro sintético tiene importe financiero cero y no se guarda como ingreso financiero. Cambios en transferencias, cuentas o evidencia invalidan la revisión. El cambio de transferencia conserva importes como no verificados y borra las confirmaciones previas.

## Evidencia

- 33 pruebas de integración y traspasos anteriores aprobadas: `/tmp/edumoney-conversion-integration-tests.log`.
- 4 pruebas SQLite aprobadas: registro, copia/restauración, reversión, cambio de cuenta y rechazo de deducción duplicada: `/tmp/edumoney-conversion-storage-tests.log`.
- TypeScript aprobado tras corregir únicamente el tipo de una fixture: `/tmp/edumoney-conversion-integration-ts-final.log`.
- ESLint dirigido aprobado: `/tmp/edumoney-conversion-integration-lint-final.log`.
- Las tres fábricas financieras/visuales previas coinciden con la fuente publicada d708e88; comparación de tokens en `/tmp/edumoney-conversion-baseline-results.json`. Evita sobrescribir modificaciones visuales ajenas.

43 ejecuciones de casos en este bloque: 37 de fuente, 3 del artefacto Web y 3 del paquete/conversión/PDF. No se ejecutó suite general ni CI. El bloque previo de fundamento tuvo su propio límite y registro.

## Límites

No incluye aún conversiones indirectas, dentro de la misma cuenta, con retenciones/cargos, elecciones preferenciales, herencias ni contribuciones prepagadas. El fundamento legal y sus fuentes oficiales están en `pr-2026-ira-conversion-foundation.md`. No se usa una tasa histórica de 2003 para 2026. No se afirma radicación, certificación ni disponibilidad del formulario final 482 de 2026. Sin pruebas autenticadas ni dispositivos físicos por falta de cuenta vacía designada.

Paquete: pr-2026-ira-conversion-integration-ade4ea58d831; 27,260,845 bytes; profundidad estática máxima 8. Verify Web artifact 3/3; integración empaquetada y PDF 3/3. Todas las fábricas ajenas y los alias SW conservados.

## Publicación

App 94efe81; Site ff4f869bc0b2709f738332ffc70ae9719e189453; versión 219, appgver_005e5957d8d48191a85d19991dbf148a; despliegue appgdep_6b1843d7f4e48191868b9f21e55934d7 succeeded. HTTP 36/36 aprobado, incluyendo hashes y caché de index/SW. Total bloque 44/100 casos, contando la comprobación HTTP como caso coherente. Primer archivo de despliegue rechazado por ruta de entrada; se corrigió a dist/server sin cambiar el JavaScript verificado.
