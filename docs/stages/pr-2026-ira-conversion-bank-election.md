# PR2026 — elección bancaria en conversiones IRA

Estado: implementada, verificada y publicada como versión226.

## Alcance implementado

La entrevista existente admite elección bancaria10% en conversiones cualificadas PR deducible→no deducible del mismo titular. Se reutilizan el verificador bancario, la coordinación anual100USD/trimestral25USD y el comparador ordinario/preferencial. No se aplican requisitos falsos de60años a la conversión cualificada ni se modifica el dinero disponible. Todo rendimiento imponible de esta modalidad debe ser interés bancario elegible certificado; mezclas siguen pendientes.

Exige elección escrita vigente anterior al pago, documentos y versiones actuales, certificación de interés elegible, base independiente de exclusiones, comprobación de remisión y débito real para retención positiva. La prueba debe coincidir con el tratamiento escogido. Se permite retención cero exclusivamente si la exclusión trimestral certificada cubre todo el interés; no se fabrica crédito ni débito. Cambiar modalidad borra aprobaciones previas. Se conserva el caso bancario ordinario y las elecciones no bancarias(C)/(D). La misma fuente financiera alimenta la proyección sin crear ingreso de efectivo ni gasto de consumo.

## Fuente oficial

Código de Rentas Internas publicado por Hacienda: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . PDF identificado como revisión impresa28mayo2026, SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f.1081.02(d)(1)(B),(E),1023.04(b),1031.02(a)(3)(K),1081.03(d)(4)(A)(i),(ii). Reg8299 https://hacienda.pr.gov/sites/default/files/8299.pdf , SHAb2c1b39395bc81368d91a27b27dced936e98fd10a8fa0cb739a9ff80c1cf5221,1081.03(d)-2(c). No se importa tasa histórica12.5% ni planilla federal.

## Verificación

72 casos aprobados antes del paquete:17 nuevos (normal/preferencial, exclusiones, documentos, contradicciones y cambios de modalidad),1 SQLite con persistencia/restauración/reversión,23 elección bancaria existente,20 conversión elección(C),11 coordinación trimestral. TypeScript y ESLint dirigido aprobados. No suite general/CI ni cuentas reales. La fuente permanece inmutable al calcular; retención real reduce patrimonio una vez y no afecta disponible.

Paquete pr-2026-ira-conversion-bank-election-bb70ea968046,27,641,952bytes, profundidad8 (límite preventivo8). Guard32 intacto, fábricas ajenas y aliasSW conservados. ArtefactoWeb3/3 y cálculo/guardas/PDF3/3 aprobados después del paquete final. Las mismas seis comprobaciones del primer paquete también fueron aprobadas antes del ajuste de una etiqueta.84 casos ejecutados antes deHTTP;86/100 conservador incluyendo ambos empaquetados. HTTP36/36 aprobado.85 casos ejecutados,87/100 conservador contando ambos empaquetados.

## Pendientes separados

Continúan como trabajo interno: modalidades mixtas, elecciones sin retención fuera de exclusión documentada, conversiones intracuenta/entre años, CO/separada, beneficiarios especiales, bases de inmuebles/capital, otros créditos/deducciones y coordinación de estimador IRA con reinversiones indirectas. Documentos482/CT2026 finales, redondeos oficiales y certificación no se dan por verificados. No se afirma preparación completa ni radicación.

## Publicación

Código locald6c111376c32603bcb8bd42176580c891c54f1ed; GitHubd0983f571b958c155e3f7d2e61468ed2ba85bc4e, mismo árbolf1264719ecd73a64073007f828aa15b5b67b0105. Site4353756a27482745fbabaa5d92d2e6022e6863b8; versión226/appgver_4af0ef8fb91c81918cb704d1fbc52509; despliegueappgdep_6b185c4c8d5c8191887533624bcf5e56 succeeded. Se verificaron36 recursos HTTP conhashes exactos y revalidación deHTML/SW. No pruebas autenticadas ni dispositivos físicos sin cuenta vacía designada. Se mantiene el objetivo activo: todavía existe desarrollo interno pendiente.
