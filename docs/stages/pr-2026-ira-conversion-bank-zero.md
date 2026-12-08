# PR2026 — intereses bancarios certificados en conversión sin retención

Estado: implementado, verificado y publicado como versión222.

La misma entrevista contributiva y la misma prueba institucional admiten ahora «Intereses bancarios certificados · sin retención». Requiere confirmación expresa del cero retenido, importe cero verificado y ausencia de ajuste identificado. Se rechaza cualquier importe positivo, identificación de débito o afirmación de contribución retenida/remitida en esta modalidad. No se infiere retención por el hecho de que haya intereses, ni se crea un crédito o un débito financiero.

La parte de intereses elegibles puede recibir la exclusión bancaria legal compartida con las distribuciones ordinarias y otras conversiones del mismo titular. No recibe100USD por cada rama. La prueba debe separar la base certificada de esa exclusión y declarar lo usado en otras cuentas. Se conserva el cálculo ordinario sobre el ingreso tributable restante; no se activa una elección preferencial.

El selector y los controles reutilizan los componentes y temas existentes. Cambiar modalidad/transferencia/comprobante invalida la evidencia anterior. Se conservan pruebas de retención positivas de la versión221: la ausencia del nuevo campo retentionMode se interpreta como la modalidad retenida histórica, nunca como cero certificado. Valores de modalidad desconocidos quedan pendientes.

## Referencias oficiales

Se reutilizan las fuentes oficiales y SHA de `pr-2026-ira-indirect-conversion.md` y `pr-2026-ira-conversion-bank.md`. Código1081.03(d)(4)(A)(i),(e) remite a1081.02(d);1031.02(a)(3)(K) incluye expresamente intereses elegibles distribuidos deIRA y establece100USD por individuo desde2019; la exclusión es por contribuyente, no por cuenta ni por comprobante. Revisado el texto de páginas111–112 impresas en la compilación2026, sin crear formulario2026 ni reglas federales. La falta de retención no autoriza inventar un pago: se computa el ingreso y solo se acredita lo efectivamente certificado y conciliado.

## Pruebas

57 ejecuciones antes del paquete:13 nuevas de integración,41 de almacenamiento SQLite/regresión positiva y3 adicionales seleccionadas. Todas aprobadas. Cubren conversión directa e indirecta en día60, coordinación con distribución retenida, uso previo de la exclusión, prueba contradictoria/cero no verificado/interés inválido, cambio de modalidad y conversión pequeña completamente excluida. La prueba SQLite conserva disponible/restringido/total e historial de ingresos/gastos, y el mismo resultado tras restaurar la copia. TypeScript y ESLint dirigidos aprobados. Sin suite general ni CI.

No se han hecho pruebas autenticadas ni de dispositivos físicos: no hay cuenta vacía designada. Siguen pendientes casos con exclusión aplicada en origen, preferencias, CO/separada de conversión retenida y otras modalidades ya documentadas. No se declara completa toda la preparación contributiva ni verificados482/CT2026/redondeos/certificación.

Paquete pr-2026-ira-conversion-bank-zero-6a83ba37ac33:27,269,952bytes, profundidad máxima8, fábricas ajenas y aliasSW conservados. ArtefactoWeb3/3 y paquete/cálculo/PDF3/3 aprobados.63/100 casos antes deHTTP.

## Publicación verificada

Appca2b11a; Site1a5ad781e3275fc23bf4a26cb4a294c9a1f7ecab; versión222/appgver_fa06e8a2e3e8819183d9e28ca051df84; despliegueappgdep_6b184cad07a0819188c1f7311221b2a2 succeeded. HTTP36/36 con hashes y caché verificados.64/100 casos del bloque, sin fallos ni repeticiones innecesarias. No se hicieron pruebas autenticadas ni físicas.
