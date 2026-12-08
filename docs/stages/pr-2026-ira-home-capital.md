# Coordinación de venta de vivienda e IRA diferida2026

## Alcance implementado

Se conecta la venta de la misma residencia al cálculo de capital existente mediante una referencia a la operación, propiedad, titular, escritura vigente y fecha. La ganancia certificada se concilia con la ganancia de esa propiedad después de base/exclusiones y ANTES de compensaciones anuales o arrastres. Se vuelve a evaluar capital desde la fuente original; nunca se confía solo en un importe escrito o en el neto agregado. Continúa reconociéndose por separado como ingreso ordinario la parte tributable de la IRA anteriormente aplicada a la vivienda. Ninguna exclusión de residencia ni compensación de capital convierte esa IRA en ingreso exento.

Se permite reutilizar una escritura vinculada al ingreso financiero de la venta únicamente cuando el motor de capital ya comprobó esa misma operación; se conserva el precio y neto financieros originales. La copia contributiva usa movimientos virtuales de efectivo cero y no escribe balances. Los casos externos anteriores con ganancia tributable cero conservan compatibilidad; si la propiedad ya aparece en capital deben vincularse expresamente y no admitir un cero contradictorio.

La entrevista reutiliza sus selectores, documentos versionados, temas y PDF. Cambiar origen, operación o documento invalida las aprobaciones/cantidades pertinentes. El estimador de aportaciones IRA comparte la misma conciliación, incluida la validación del cálculo de capital. No hay nuevos botones, pantallas o registros financieros.

## Fuentes oficiales

Código de Rentas Internas,1081.02(d)(6),p508: la distribución diferida se reconoce como ingreso ordinario al vender o disponer de la vivienda, aunque la propiedad resulte en pérdida o esté exenta.1031.02(a)(16)(B) no extiende la exclusión de vivienda a ese ingreso IRA.1034.04(m)(6) preserva la excepción relativa a ganancias de vivienda financiada con IRA. https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf ; SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. No se preparan planillas federales ni se convierte documentación2025 en final2026.

## Pruebas

72ejecuciones previas al paquete aprobadas:17nuevas iniciales,54incluyendo18actualizadas y regresiones de disposición/estimador,1compensación anual dirigida. Se cuentan repeticiones. TypeScript y ESLint dirigidos aprobados tras corregir los tipos/referencia del selector; no se ejecutó suite general ni CI. Las fuentes son ficticias; no hay pruebas autenticadas ni dispositivos físicos. PDF/artefacto y HTTP se comprobarán después del empaquetado definitivo. Presupuesto máximo100por bloque.

## Pendientes

Esta etapa coordina disposiciones con retiros IRA del mismo2026 y la cobertura de residencia ya verificada. La historia de diferimientos de años anteriores, reinversión efectiva/base sustituta, otras titularidades y demás regímenes IRA siguen como desarrollo interno separado.482/CT2026finales, redondeos y certificación permanecen sin verificación completa; no se declara radicación ni preparación total.

Paquete finalpr-2026-ira-home-capital-62cd754548dc/27,666,134bytes/profundidad8. Artefacto3/3 y paquete5/5 aprobados después de empaquetar: cálculo separado/fuente inmutable, estimador compartido, base vigente, PDF y callbacks reales del selector/documentos con fronteras visuales simuladas. Consumo80ejecuciones funcionales y81conservador incluyendo empaquetado; HTTP pendiente.

## Verificación oficial adicional del8 de diciembre2026

El portal de individuos respondióHTTP200 y enlaza una convocatoria real de certificación2026, aunque conserva texto de enlace2019. Se leyó el PDF oficial13julio2026, SHA2560917accbfe1a9fe75285000c1e996bda5aff5410c0084142b65955a28695cf98: convocatoria para preselección/certificación, plazo original31julio2026 e inicio previstoagosto2026. Exige, entre otros, plataformaWeb, controlesTLS/AES/MFA, registros empresariales y pruebas/acuerdo con Hacienda. No es el482final ni acredita a EduMoney; no se sometió solicitud ni se contactó a Hacienda. La falta del482en estas páginas no demuestra que no esté publicado en otro lugar. Se conserva como pendiente verificar documento final/proceso externo. Véase evidenciaofficial-2026-publication-check.json.

El primer despliegue232(appgdep_6b18757e94088191a9508bbd98285caa) falló por error desconocido de infraestructura workers-sdk. Se comprobó el índice de producción antes de reintentar: no había servido el nuevo232. Se reintentó exactamente la misma versión/commit, sin alterar código ni repetir pruebas del paquete. Despliegue de reintentoappgdep_6b18760145fc8191b1ad729cb193a3b6 pendiente.

Cierre232publicado/verificado: fuenteoriginald65fcdc3d5af3f9c744fa5a07f5a1094da21a52b/GitHub871d9ccf1823d58b6d4465e561f99e9cd7d3ab77, mismoárbol8f86a67cbeb8077d56a8a95769ecc4f30905e8c7. Site4dd1fa05a5005907a128cd3426a9fc3bd06d1a18; versión232/appgver_c7cbd691e2448191a75209833cf8f7b8. Primerdesplieguefalló(errorinfra), reintentoappgdep_6b18760145fc8191b1ad729cb193a3b6 succeeded. HTTP36/36hash/cachéaprobados.81casosfuncionalesaprobados(72previos+3artefacto+5paquete+1HTTP). Presupuesto88/100conservadorincluyeempaquetado1,indexHTTPprevio1,3consultasoficiales,2intentosdespliegue; sinCI/suitegeneral/autenticadas/físicos. Finalbuild62cd754548dc/27666134bytes/depth8. GoalACTIVO. Siguientebaselinefuncional871d9cc(code232),Site4dd1fa0;manifestchainappendpr-2026-ira-home-capital;68200libre.
