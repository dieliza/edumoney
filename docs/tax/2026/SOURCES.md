# Fuentes consultadas para 2026

Consulta del 3 de diciembre de 2026, solo organismos gubernamentales. SOURCE_MANIFEST.json conserva hashes de la recuperación directa cuando corresponde. Ninguna fuente recibió datos personales o financieros.

- Código revisado: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . SHA-256 2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f; 9,237,051 bytes, 1,104 páginas. Revisión impresa 28 mayo 2026. Secciones 1021.01, 1021.02, 1021.06, 1033.15 y 1033.18 revisadas para el candidato, no todo el Código.
- Índice de Individuos: https://hacienda.pr.gov/individuos/contribucion-sobre-ingresos . Distingue radicación 2025 de convocatoria para desarrolladores 2026.
- Repositorio enlazado oficialmente: https://hacienda.pr.gov/planillas-formularios-y-anejos/repositorio?field_documentos_contribuyente_value=individuos&field_documentos_n_mero_value=&field_documentos_tema_value=All&field_documentos_tipo_contrib_value=contribucion-sobre-ingresos&field_documentos_tipo_value=planilla . La vista consultada encabeza el 482 informativo de 2025; no se verificó un 482 de 2026 en ella. No es prueba universal de inexistencia.
- BI RI 26-06: https://hacienda.pr.gov/publicaciones/boletin-informativo-de-rentas-internas-num-26-06-bi-ri-26-06 . Informativas y comprobantes 2026; no sustituye el 482 ni el CT de 2026.
- IRA federal 2026: https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 . Referencia a Notice 2025-67. Distingue base IRA de catch-up federal y reglas de deducción. La remisión PR en 1033.15(a)(7)(H) a 219(b)(5)(A),(C) no se convierte en una autorización automática de catch-up federal para PR.
- Convocatoria 2026: https://hacienda.pr.gov/sites/default/files/convocatoria_desarrolladores_efile_planilla_2026_13.07.2026_rev_ddd_rev_jrq_limpio.pdf . No certifica a EduMoney. La radicación electrónica supone un proceso separado ante Hacienda; no se implementó ni se contactó a Hacienda en nombre del usuario.
- Alivio 2025: https://hacienda.pr.gov/publicaciones/carta-circular-de-rentas-internas-num-26-10-cc-ri-26-10 . No se importó al año contributivo 2026 ni se sumó como reintegro de una planilla 2026.

## Ampliación de negocios

Se consultó además la compilación reglamentaria de Hacienda de julio de 2026 y se revisaron secciones adicionales del Código para inventario, depreciación, pérdidas y crédito extranjero. `BUSINESS_RULES_PROGRESS.md` y `SOURCE_MANIFEST.json` distinguen fecha de compilación, fecha de los reglamentos, alcance revisado y validación formal pendiente. Los documentos de 2025 solo sirvieron de contraste histórico; no se reutilizan como formularios oficiales de 2026.

## Ampliación de pensiones y créditos CBA

El Código se recuperó nuevamente por HTTP y mantuvo su SHA-256. Se revisaron 1031.02(a)(13)(A)–(D), 1021.02(a)(5),(6) y su remisión a 1051.01(b). `PENSIONS_CBA_PROGRESS.md` distingue la CBA individual de la contribución mínima corporativa, y documenta qué casos de pensiones e historial requieren revisión adicional. No se convirtió una fecha de URL en vigencia ni se activaron reglas sin aprobación.

## Ampliación del Anejo A personal

Se revisaron 1033.15(a)(1), (3) y (5) del Código preservado y la DA 25-04 para distinguir donativos deducibles de créditos especiales. `PERSONAL_A_PROGRESS.md` registra supuestos, excepciones y qué beneficios del principal estudiantil no se implementaron. Las instrucciones de 2025 se usaron como contraste, sin mapeo a formularios de 2026.

## Ahorro educativo 2026

BI RI 26-06, sección C del 480.7B, consultado directamente, confirma el límite de 1,000 para 2026 y la remisión a Ley 178-2025. Se revisaron 1033.15(a)(8)(A)–(F) y 1081.05 del Código conservado. `EDUCATION_PROGRESS.md` distingue el importe antiguo de 500, orden certificado, aportantes externos, edad, coordinación con nómina y casos no implementados. Ningún dato financiero personal se envió a fuentes externas.

## Principal estudiantil y siniestros

Código preservado: 1033.15(a)(5), Ley 24-2015 art. 5, y 1033.15(a)(10), contrastados con instrucciones oficiales 2025 pp. 28–29. No se presume elegibilidad de un pago. DA 18-05: https://hacienda.pr.gov/publicaciones/determinacion-administrativa-num-18-05 . Es histórica de 2017: sus dispensas no se aplican a 2026. No se incorporan parámetros CT de otro año.

## IRA conjunta ordinaria

Código descargado nuevamente, mismo SHA; revisados 1033.15(a)(7)(B),(C),(D),(H), pp. 27–28 de instrucciones 2025 y base 2026 de Notice 2025-67. `IRA_JOINT_PROGRESS.md` delimita ingreso combinado y exclusión patronal/federal; no copia el límite histórico de planes de retiro a 2026.

## CC RI 26-03 y coordinación patronal/IRA

Consultada página oficial y descargado PDF firmado de 19-feb-2026 (publicación Web 20-feb); SHA y fechas conservados en docs/stages/evidence/pr-2026-employer-ira/official-source.json. Se contrastó con 1081.01(d)(7)(A),(C) y 1033.15(a)(7)(H) del Código preservado. Ver `EMPLOYER_IRA_PROGRESS.md` para alcance PR, límites e incertidumbres; no se implementa planilla federal.

## Separada y CO

Se revisaron 1021.03(a), 1061.01(b)(2)(B), 1021.01(b)(6),(c), 1021.02(b)(4), 1033.15(a)(1)(E),(10) y 1033.18 del Código oficial preservado. Instrucciones 2025 pp. 47–49 como contraste, no como formulario 2026. `MARRIED_PROGRESS.md` detalla alcance y excepciones pendientes.

## Hipotecas separadas

Código preservado 1033.15(a)(1)(A),(C),(D),(E) y 1061.01(b)(2)(B), contrastados con instrucciones 2025 pp. 24–25 descargadas nuevamente. La portada impresa confirma 2025 aunque la metadata del PDF sea antigua. SHA/URL y uso conservados en docs/stages/evidence/pr-2026-separate-mortgage/source.json. Ver `SEPARATE_MORTGAGE_PROGRESS.md`; no se asume formulario ni aprobación 2026.

## Puntos y no deudores

CC RI 18-01 recuperada y contrastada con 1033.15(a)(1)(F),(G) del Código preservado e instrucciones 2025 p. 25. El procedimiento histórico por correo no se implementa. Para puntos financiados se admite solo calendario mensual del prestamista ya revisado, sin inferir una regla universal para días parciales o eventos especiales. Fuentes y limitaciones en `MORTGAGE_EXTRAS_PROGRESS.md` y evidencia asociada.

## Eventos hipotecarios

Código 1033.15(a)(1)(A),(C),(D), instrucciones 2025 pp. 24–25 descargadas nuevamente y DA 16-14 contrastadas. No se verificó una regla general de aceleración de puntos ni convención universal para meses parciales en las fuentes consultadas; no se importan reglas federales por analogía. SHA/uso en docs/stages/evidence/pr-2026-mortgage-events/sources.json.

## Verificación adicional para activación

Publicación 26-03 versión 2 descargada: 480.7A 2026, p. 60, campos pagados/financiados y plazo en meses verificados en texto técnico y visual. Reglamento 6091 Art. 1155-1(f)(6) distingue información de deducción. La compilación reglamentaria de julio 2026 no aportó una fórmula verificada para los casos especiales buscados. Ver `MORTGAGE_RULE_VERIFICATION.md`; sin inferir prohibición ni activar una regla por aparecer en una informativa.

## Negocios en CO/separada

Código preservado, revisión impresa 28 de mayo de 2026: 1021.03(a)(3),(6), p. 43, y 1061.01(b)(2)(B), p. 349. Apertura oficial del Código comprobada en esta sesión; texto detallado contrastado con copia/hash preservados. Instrucciones 2025 pp. 47–49 y 77–80 consultadas desde copia preservada (el buscador no logró abrirlas de nuevo). Solo contraste conceptual, no mapeo 2026 ni regla nueva aprobada. Ver `MARRIED_BUSINESS_PROGRESS.md` para alcance K/M, exclusiones y pendientes.

## Comprobación posterior de atribución matrimonial

Nueva descarga del Código: mismo SHA `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`, 9,237,051 bytes. Instrucciones 2025: SHA `9afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69`, 714,314 bytes, texto de la descarga actual contrastado. Hallazgo 1033.01(b)(1), p. 143: agrupación de negocios principales de cónyuges en conjunta; se añade pendiente de coordinación de pérdidas. No se infiere regla de separada ni documentación final 2026. Fuentes y referencias manuales en `MARRIED_VALIDATION.md`.
