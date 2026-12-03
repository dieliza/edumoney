# PR 2026: intereses de vivienda, donativos e intereses estudiantiles

3 de diciembre de 2026, continuación de `dfd8171`, rama `feat/pr-2026-tax-completion`. Se amplía el cálculo candidato del Anejo A sin alterar datos financieros, Web publicada, reglas aprobadas ni formularios de 2025. No agrega pantallas, botones, tablas ni preguntas al flujo personal.

## Fuentes y alcance legal

Se revisaron estas disposiciones en el [Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf), revisión impresa 28 de mayo de 2026. SHA-256 ya comprobado: `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`. Se utilizó el artefacto preservado y se consultaron búsquedas gubernamentales; no se declara un nuevo barrido legislativo exhaustivo.

- **1033.15(a)(1)(A),(C),(D)**, páginas impresas 170–172: intereses de préstamos hipotecarios elegibles para vivienda, máximo 35,000 y 30% del mayor AGI modificado entre el año corriente y tres anteriores; la excepción de 65 años al cierre elimina las limitaciones del inciso C. Para cónyuge se exige radicación conjunta en esta ruta. El AGI modificado incorpora exclusiones, ingresos exentos y pensión alimentaria de menores según el Código. Residencia principal puede estar fuera de Puerto Rico; la segunda debe estar en Puerto Rico y cumplir uso personal mayor de 14 días y del 10% de los días de alquiler a mercado.
- **1033.15(a)(3)(B)(i)**, páginas 174–175: ruta ordinaria de donativos en efectivo elegibles, límite 50% del AGI. No se usa el 10% de donativos corporativos. Se requieren cualificación y servicio a residentes de PR revisados para la ruta implementada.
- **1033.15(a)(5)**, página 178: intereses universitarios elegibles del propio individuo, cónyuge o dependiente. No se toma automáticamente el principal. El mismo artículo contempla beneficios especiales sobre principal bajo otra ley; **esos beneficios no se implementaron ni se presentan como cero**.
- Como contraste histórico se consultaron las [instrucciones de individuos 2025](https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf), páginas 24–28. No se reutilizan sus números de casilla o coordenadas como si fueran de 2026.
- [DA 25-04 de Hacienda](https://hacienda.pr.gov/publicaciones/determinacion-administrativa-num-25-04) distingue crédito por donativo a la Fundación del Palacio de Santa Catalina de la deducción por el mismo donativo. No se implementó la concesión de ese crédito; se bloquea el uso doble de su evidencia.

Las reglas numéricas se conservan en `PR_2026_PERSONAL_A_RULES` con versión y fuente. Continúan pendientes de revisión de vigencia completa y aprobación exclusiva del propietario antes de usar cálculos con datos reales.

## Implementación

`pr-2026-personal-schedule-a.ts` recibe el `TaxSnapshot` y expediente existentes, pagos revisados y comprobantes versionados. Cada importe deducible debe estar confirmado y no exceder el pago real. Se exige revisar explícitamente el año contributivo de la evidencia, sin deducirlo de la fecha de emisión o del movimiento. No deriva intereses del pago completo ni convierte una informativa en una transacción nueva. Se admiten pagos existentes de gasto/pago de deuda para intereses y gastos existentes para donativos.

- **Vivienda:** agrega los intereses antes de aplicar el límite, sin multiplicarlo por préstamo. Revisa fechas de nacimiento de los declarantes; para menores de 65 exige historia completa 2023–2026. En la excepción por edad puede bastar el año actual. Admite una residencia principal y una segunda; varias hipotecas sobre la misma propiedad comparten el mismo límite. Puntos, cooperativas, préstamos especiales/no plenamente garantizados, reclamación por no deudor y cómputos separados/opcionales requieren otra revisión.
- **Donativos:** suma importes de efectivo elegibles, aplica el límite candidato y conserva exceso para revisión, sin declararlo automáticamente arrastrable. Bienes, arte, servidumbres, excepciones de donantes e incentivos/créditos especiales quedan fuera de esta ruta.
- **Préstamo estudiantil:** solo suma el interés revisado. Exige relación con estudiante y usos universitarios elegibles. La deducción especial del principal, sus requisitos, años utilizados y topes quedan pendientes.
- **Trazabilidad:** bloquea movimiento duplicado, versión antigua, monto mayor al pago, comprobante eliminado o sustituido y uso del mismo pago como gasto de negocio y deducción personal. La prueba de identidad usa IDs locales; no envía documentos ni datos personales a Hacienda o servicios externos.

`preparePr2026ControlledCase` concilia AGI y estado de radicación contra la hoja, incorpora la deducción una sola vez y exige que la deducción genérica adicional sea cero revisado en esta ruta, evitando volver a sumar los mismos importes. Los gastos médicos e IRA candidatos existentes siguen separados y se integran una vez. Las fracciones de centavo se conservan; el cálculo del núcleo queda pendiente si requieren una regla oficial de redondeo.

`settlePr2026ControlledCase` bloquea que un documento ya utilizado en una deducción vuelva a utilizarse como crédito. Es una ruta conservadora: comprobantes combinados con varios tratamientos y división de un pago entre varias reclamaciones necesitan revisión específica.

## Ejemplo integrado comprobado

Ingreso/AGI revisado 50,000; interés hipotecario elegible 8,000 sobre un pago total de 12,000; donativo elegible 2,000; interés estudiantil 500 sobre un pago total de 2,000. Deducciones nuevas: 10,500. Exención personal 3,500; sin otros importes deducibles: base regular 36,000. Tabla candidata 2,660 × 92% = **2,447.20**. Retenciones reales revisadas 5,000; exceso candidato 2,552.80. No se presenta como reintegro aprobado ni se emite un 482 oficial.

También se verificó: límite hipotecario 35,000 una sola vez, uso de ingresos modificados de años anteriores, umbral exacto de 65 años, segunda vivienda, máximo de donativos, exclusión del principal, ediciones/eliminaciones, comprobantes sustituidos, fracciones y uso doble entre negocio/A/crédito.

## Evidencia y pendientes

**100 ejecuciones, todas aprobadas**, incluyendo repeticiones: 18 nuevas; 75 regresiones (incluyen pensiones/CBA, negocios, expediente guiado y cálculo 2025); 6 repetidas de integración/seguridad del cálculo; 1 adicional de confirmación del año de la evidencia. Son 94 casos distintos aprobados. `docs/stages/evidence/pr-2026-personal-a/execution.json` conserva el desglose. No ejecutar suites generales ni CI adicional en este bloque. Se corrigió además un diagnóstico de TypeScript en una rama exhaustiva; no fue una falla de los cálculos.

TypeScript y ESLint de los archivos modificados pasan. ESLint general conserva los errores previos de archivos ajenos al bloque. No se realizaron recorridos de navegador, dispositivos físicos ni publicación, porque esta entrega no activa los candidatos en el producto.

Siguen pendientes, además de los casos especiales anteriores: pérdidas personales por siniestros, deducciones educativas/mi futuro y coordinación con otros aportantes, revisión IRA conyugal/combinada, otras deducciones y créditos aplicables, completar los demás anejos, vigencia/documentos finales de 2026, equivalencia oficial de precisión/redondeo, aprobación y activación con una cuenta de prueba vacía. Estas tareas incluyen implementación propia; no se atribuyen todas a documentos de Hacienda.
