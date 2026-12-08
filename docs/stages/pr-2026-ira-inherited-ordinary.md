# IRA deducible heredada: distribución ordinaria a beneficiario individual60+

## Fuentes vigentes consultadas8 diciembre2026

Código, revisión impresa28 mayo2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.
1081.02(d)(1)(A): quien recibe incluye distribución en ingreso bruto de retiro; base cero aumentada por ingreso exento correspondiente; distribución parcial prorratea base. No hay step-up al valor de mercado por herencia en esta regla.
1081.02(a)(7)/(b)(4): distribución del saldo dentro de5años desde muerte original o sucesor cónyuge, salvo distribución a término cierto anterior permitida. Esta implementación estrecha solo usa titular original, sin sucesor ni término cierto, con confirmación institucional del cumplimiento del saldo completo. Fechas fuera del plazo quedan pendientes; no se inventa fin de año. Muerte29feb con quinto aniversario no válido queda pendiente de revisión específica, no se redondea a otra fecha automáticamente.
1081.02(g)(1): penalidad antes60 dice beneficiario. No se importa una excepción federal por fallecimiento.

Reglamento8299:
https://hacienda.pr.gov/sites/default/files/8299.pdf
SHA256b2c1b39395bc81368d91a27b27dced936e98fd10a8fa0cb739a9ff80c1cf5221.
Artículo1081.02(a)(7)-1(a) confirma plazo/excepción. Su(b) permite elección del beneficiario para requisitos de distribución de cuenta propia. Se excluye expresamente esa elección de esta rama; queda desarrollo independiente y no se confunde con reinversión ni tasa final.

## Implementación

Se amplía modo existente de ordinaryIraWithdrawals, con revisión anidada y componentes/temas existentes. Sin ruta, cuenta o botón financiero nuevo. Evidencia de muerte y designación institucional vigentes/versionadas; cuentaPR deducible, nacimiento beneficiario60+, fecha de apertura original no posterior al fallecimiento y retiro2026. Exige base certificada para distribución, no valor heredado. Elección nueva invalida confirmaciones contradictorias de propietario original; volver al modo propio elimina revisión heredada, conserva importes y pide titularidad otra vez. Respaldo guarda evidencia y no crea ingresos/transferencias. Las proyecciones contributivas reutilizan ingreso vinculado o vista fiscal existente, igual a la rama original.

No se activa tasa final, conversión, sucesión/fideicomiso, beneficiario menor60, sucesor de cónyuge ni elección del reglamento(b) con esta rama. Siguen siendo trabajo interno pendiente; no certificación ni planilla482 final2026.

## Pruebas y presupuesto

69 ejecuciones de código aprobadas:37 IRA ordinaria/heredada,31 regresiones base/exclusión bancaria/SQLite(incluye respaldo heredado),1 guarda de elección del reglamento(b). El primer intento de ambos archivos no llegó a ejecutar casos por error de sintaxis; corregido. TypeScript también detectó etiqueta deathDate duplicada; se reutilizó la existente. No ocultar estos fallos de desarrollo ni contarlos como casos aprobados.19 casos heredados definidos,18 iniciales ejecutados y1 adicional dirigido; mover fixture a archivo compartido no cambia su contenido.

4 contrastes coherentes de fuentes/alcance. Reservar1pack,3 artefacto obligatorio,4paquete/PDF,1HTTP:82/100 si una sola verificación HTTP. Repeticiones cuentan. Sin suite general niCI, sin cuentas reales niQA autenticada/física. TS/ESLint dirigido requerido final. Mantenercap8/guard32 y actualizaciónPWA manual segura.

Paquete `pr-2026-ira-inherited-ordinary-d49201f31268`: Worker26,893,459bytes, profundidad8; módulos ajenos y aliasSW conservados. TypeScript yESLint finales aprobaron. Artículo1081.02(a)(7)-1(b)(2) también presume elección por falta de distribución dentro del plazo: queda fuera de esta rama, pendiente de revisión específica, no ingreso omitido automáticamente.

Aprobaron3 verificaciones del artefacto y4 escenarios empaquetados(cálculo, falta de certificación, menor60 pendiente, PDF no radicado). Consumo antes deHTTP81/100.

## Publicación215 verificada

Appb331ed0; Site8da3304009d63d89a52a32e540a0e377f51ca5b0. Versión215 appgver_207eb52458248191aa6dd0b1284d1211, despliegueappgdep_6b182dcd6d4881919e8553a993fa2ae0 succeeded. HTTP36/36 SHA/caché correctos, evidenciahttp.json; una ejecuciónHTTP. Bloque82/100. No declaración de cobertura completa ni radicación.
