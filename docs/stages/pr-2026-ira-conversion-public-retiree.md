# PR2026 — conversión IRA y beneficios públicos de retiro

Estado: implementada, verificada y publicada como versión225.

## Comportamiento

El selector existente de tratamiento admite la elección para quien disfruta beneficios de GobiernoPR e instrumentalidades, Judicatura o Maestros. Se reutilizan el tipo y el componente de prueba de retiro público ya existentes. Se exige documento vigente, fecha de inicio anterior o igual al pago y confirmación de beneficios activos, sistema nombrado y distribución no bancaria certificada. No se exige afirmar que esos rendimientos sean de fuente puertorriqueña: eso pertenece a la categoría(C), no a la(D).

La misma función que verificaba(C) ahora distingue ambas categorías y conserva el valor por omisión(C) para datos previos. No se duplican tasas ni cálculos. Las categorías del selector y de la prueba deben coincidir; elegir(D) borra las aprobaciones anteriores y exige una prueba nueva. No se muestra un segundo selector de categorías dentro del mismo expediente. La elección, la retención real, la base, el neto y el débito actual siguen conciliándose una sola vez. El resultado utiliza el comparador ordinario/preferencial ya existente y no aumenta el dinero disponible.

La conversión debe seguir siendo cualificada y del mismo titular, sin herencia, exceso ni prepago.1081.03(d)(4)(A)(ii) excluye(g): no se agrega el requisito de60años o una penalidad de retiro ordinario a esta conversión cualificada. Esto no amplía los retiros ordinarios de menores de60años.

## Fuente oficial

Código2026 y SHA oficiales documentados en `pr-2026-ira-indirect-conversion.md`. Revisadas páginas504–505 impresas:1081.02(d)(1)(D),(E),(F), con los tres sistemas nombrados, elección anterior al pago y retención; y1081.03(d)(4)(A)(i),(ii) que incorpora(d) y excluye(g) en la conversión. Se conserva la tasa2026 del motor existente, no una cantidad ingresada por el usuario. No se usa12.5% histórico ni se prepara planilla federal.

## Pruebas

57 ejecuciones antes del paquete:15 nuevas y42 SQLite/regresiones de(C) y retiros públicos existentes. Todas aprobadas. Incluyen los tres sistemas, fecha futura/inválida, documento sustituido o desactualizado, beneficios no activos, modalidad no bancaria sin confirmar, categoría incompatible y cambio de tratamiento. SQLite conserva el balance disponible y la trazabilidad del neto/retenido; la copia restaurada calcula igual y revertir la retención invalida el crédito. TypeScript y ESLint dirigidos aprobados. Sin CI/suite general ni pruebas con cuentas reales o dispositivos físicos.

## Límites pendientes

La ley(D) no se presenta como limitada necesariamente a rendimientos no bancarios; esta implementación cubre solamente esa parte ya coordinada. Mezclas/banco, elecciones sin retención, CO/separada con retención, conversión intracuenta/entre años y otras coberturas del ledger siguen como desarrollo interno pendiente.482/CT2026, redondeos finales y certificación no se dan por verificados. No se afirma preparación contributiva completa ni radicación oficial.

Paquete pr-2026-ira-conversion-public-retiree-51262aa540c9:27,280,880bytes, profundidad máxima8, fábricas ajenas y aliasSW conservados. ArtefactoWeb3/3 y cálculo/guardas/PDF del paquete3/3 aprobados.64 casos antes deHTTP, incluyendo una comprobación adicional aislada de la dependencia del selector en el paquete. No se repitieron las tres pruebas del paquete. Se reutilizó67600 y no se añadieron módulos funcionales duplicados.

## Publicación verificada

Fuente local1159d32deafca754a72c9965ccae717023b58ce9; GitHub5675728625b99356d5a3748a360140d2c5091974, mismo árbol b189953f94b37e7f2ba5385e22bdd3eac7f60ae6. El envío Git directo no tenía credencial; se guardó mediante la conexión GitHub con actualización condicional de la rama y se verificó igualdad exacta de contenido. Se conservó el commit local bajo refs/edumoney/local-source. Site7afa80cad83c48d19a5c6f8605104f402cb32879; versión225/appgver_780a37c10bcc8191924408cdc4025d6a; despliegueappgdep_6b18564c6ec8819196512ed05d4ecead succeeded. HTTP36/36 con hashes/caché.65 casos ejecutados,66/100 conservador incluyendo empaquetado. Sin CI/suite general ni cuentas reales/dispositivos físicos.
