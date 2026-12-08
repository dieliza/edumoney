# PR2026 — residencia principal de cónyuges en conjunto ordinario

Estado: implementado, verificado y publicado como versión230.

## Cobertura y evidencia

Se reutiliza el selector de la entrevista de residencia y se permite titularidad de cónyuges propietarios comunes en partes iguales, en planilla conjunta ordinaria. Se requiere acreditar matrimonio y convivencia a la fecha de venta, el carácter común/igual de la propiedad, ausencia de una elección previa de ambos y elección escrita a la que ambos se unen. Las fechas de nacimiento, posesión y uso corresponden al cónyuge seleccionado; cuando uno cumple los requisitos legales, se considera que ambos los cumplen conforme al inciso(D)(v). No se presume edad ni elegibilidad del otro.

La ganancia positiva total debe quedar completamente excluida dentro del alcance verificado de150,000USD, sin duplicar automáticamente el importe ni sumar límites no comprobados. Se conserva la cobertura individual anterior. El cómputo opcional/separado, partes desiguales, separación o convivencia distinta, una elección previa, exclusión parcial y otros regímenes siguen pendientes de su coordinación específica. No se aplica la exclusión a ingreso IRA diferido ni se cambia su tratamiento.

La aplicación reserva la elección de ambos titulares para impedir una segunda propiedad revisada con el mismo beneficio. Cambiar el cónyuge seleccionado borra las fechas y la referencia de elegibilidad de la otra persona y deja cantidades/aprobaciones sin confirmar. Cambiar titularidad o documento escrito exige nueva revisión; no se eliminan registros financieros ni historiales. El selector de cónyuge aparece antes de sus fechas y se reutilizan controles y temas existentes, sin nuevas pantallas o botones.

## Fuentes oficiales

Código2026, revisión impresa28mayo2026: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf ; SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.1031.02(a)(16)(A),(B),(C),(D)(v),(vii),páginas117–118: elección escrita conjunta, requisitos de propietarios comunes y estado civil a la fecha de venta; quien no convive con su cónyuge o está legalmente separado no se considera casado para esta disposición.

Como contraste histórico se leyeron las instrucciones2025 de Hacienda, páginas58–59: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf , SHA2569afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69. Hablan de150,000USD y elección de una vez en la vida del contribuyente o su cónyuge; no se usan como formulario ni instrucciones finales2026, ni justifican multiplicar automáticamente el importe. Esta implementación cubre únicamente la parte común verificada bajo el límite existente del motor. No se declara que300,000USD sea el límite oficial aplicable.

## Pruebas previas al paquete

79ejecuciones aprobadas:21casos nuevos iniciales,49regresiones individual/tasas/SQLite(incluida restauración de titularidad conjunta),1mensaje de revisión de ingresos luego de exclusiones,4casos seleccionados de arrastres conjuntos y4comprobaciones dirigidas después de añadir la convivencia a la fecha de venta(2cónyuges elegibles,1separación y1SQLite conjunto). Esas4repeticiones se cuentan dentro del presupuesto; no se volvió a ejecutar la suite anterior completa. Se mantiene la validación de ingresos: una ganancia excluida no se convierte en otro ingreso tributable, y una respuesta desactualizada muestra orientación sin cambiar la fórmula.

TypeScript y ESLint dirigidos aprobados. No CI/suite general, pruebas autenticadas ni dispositivos físicos. Los datos son ficticios y la base SQLite es de prueba. Ambos casos de guardar/restaurar preservan el precio de venta original, balances y movimientos; un documento de elección modificado invalida el cálculo.

## Pendientes

Otras modalidades matrimoniales y el resto del alcance contributivo del ledger son desarrollo interno. Exclusión parcial/reinversión, inmuebles y retiros especiales no se presentan como terminados. Documentos482/CT2026 finales, redondeos y certificación siguen sin verificación completa. No se atribuye radicación ni preparación total de todas las planillas.

Paquete definitivo pr-2026-capital-residence-spouses-eee3d5c0080d,27,657,942bytes, profundidad8. Se conservan las fábricas ajenas, aliasSW y guard32. Se regeneró desde la versión229 limpia después de completar la comprobación de convivencia del inciso(D)(vii); no se ejecutaron comprobaciones funcionales del artefacto sobre el paquete preliminar.

ArtefactoWeb3/3 y paquete5/5 aprobados después del empaquetado definitivo. Incluyen el cálculo conjunto y su fuente inmutable, precio de venta financiero intacto, elección vigente, PDF y callbacks reales de la entrevista con fronteras visuales simuladas.87ejecuciones antes deHTTP, todas aprobadas. Las pruebas aisladas no equivalen a pruebas autenticadas ni de dispositivos físicos.

## Publicación verificada

Fuente original78688ed305b1ce8dbfba2736e8e79dd7391cbefd/GitHub4b6b90d664475ce252b4688d88710d6c12d82a0a, mismo árbolaebee4049b60762d16f0288ce11ece83516cefac. Site61938ee9e07bce82aa48a2ce8626c8e922e5fa77; versión230/appgver_48432bb21dd88191b7e610804ef242a2; despliegueappgdep_6b186c755c3c8191b079ea4faf9d9184 succeeded. HTTP36/36 con hashes y caché aprobado.88ejecuciones funcionales aprobadas,90/100 conservador incluyendo ambos empaquetados. No CI/suite general ni pruebas autenticadas/dispositivos físicos. El objetivo contributivo sigue activo mientras reste desarrollo interno.
