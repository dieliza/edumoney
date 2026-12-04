# Puerto Rico 2026: retiros IRA ordinarios y saldos revisados

Autorización vigente: completar e integrar el trabajo contributivo verificable sin solicitar otra confirmación entre etapas. Alcance: Puerto Rico; no se desarrolla una planilla federal. Esta entrega continúa la versión197.

## Implementación

- El cierre revisado individual y conjunto ahora publica el saldo estimado cuando todos los componentes, pruebas de pago y resultados exactos están completos. Pago positivo, sobrepago negativo y cero confirmado. Sin conciliación completa o con algún pendiente, el saldo permanece desconocido. No cambia la fórmula contributiva.
- Las planillas separadas mantienen el pago/sobrepago de cada cónyuge; nunca se compensan como una sola planilla. La interfaz y el PDF explican esa separación.
- El PDF de una revisión completa deja de describirse erróneamente como un estimador exclusivamente salarial antes de créditos. Conserva la identificación de estimación no radicada, sin imitar un Formulario482 oficial2026.
- Retiros ordinarios del propio titular de una IRA deducible cualificada de Puerto Rico, con60 años cumplidos en la fecha del pago, base exenta cero, retención cero y sin elección preferencial ni evento especial: se concilian con la transferencia real y el comprobante vigente.
- Si ya existe un ingreso financiero vinculado al comprobante, se reutiliza su importe y versión. En otro caso se exige confirmar que no existe otro ingreso registrado. Se crea únicamente una vista contributiva temporal, nunca un movimiento financiero, ingreso contable ni transferencia nuevos.
- El retiro no recibe la exención general de pensión ni se convierte en remuneración elegible para deducir otra aportación IRA. Se integra al ingreso bruto ajustado y a la base de reducción; exige revisar la CBA fuera de la excepción salarial. Se protege de la compensación de pérdidas principales de negocio. En cónyuges se asigna al titular, sin convertirlo en ganancia comercial ni exigir CBA al cónyuge que solo recibe salario/pensión.
- Se conservan los rollovers y distribuciones no deducibles cualificadas de las versiones anteriores. Los formularios usan los componentes y temas existentes.

## Fuentes oficiales verificadas

Código publicado por Hacienda, revisión impresa28 mayo2026, §§1081.02(d)(1)(A)–(C) y1031.02(a)(13): https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . Huella previamente comprobada:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. Se releyó el texto oficial en este bloque. No se atribuye a la revisión impresa la fecha distinta del nombre del archivo. La regla ordinaria incluye las distribuciones; las elecciones preferenciales posteriores a2018 no se sustituyen por la tasa histórica17%. La exención general de pensión requiere los planes y circunstancias de1031.02(a)(13), que no se presumen para una IRA1081.02.

Comprobación pública adicional: https://hacienda.pr.gov/node/5770 identifica expresamente Formulario482 e instrucciones2025. https://hacienda.pr.gov/node/4999 y BI26-01 identifican parámetros de CT2025. No se localizaron y verificaron documentos finales482/CT2026 en la búsqueda dirigida; esto no prueba su inexistencia. El portal de ingresos anuncia certificación2026 pero enlaza una dirección con sufijo2018 que el navegador de investigación no pudo abrir. No se infiere que su documentación sea2026 ni se habilita radicación por ese anuncio. https://hacienda.pr.gov/individuos/contribucion-sobre-ingresos .

## Validación y presupuesto

79 ejecuciones de código consumidas:37 de integración/cierre,18 iniciales de IRA ordinaria (17 aprobadas y1 fallo del fixture por incluir answers en working),1 repetición corregida aprobada,3 pruebas dirigidas de atribución/protección aprobadas,18 regresiones aprobadas y2 saldos pago/cero aprobados. El fallo era del fixture de negocio y quedó corregido separando sus respuestas guiadas; no se publicó ningún artefacto con ese fixture incorrecto. Las pruebas verifican preservación de fuentes, duplicados, versiones, alcance, edad exacta, CBA, propiedad y negocios. No se ejecuta suite general ni se reinicia el contador.

Se reservan conservadoramente10 comprobaciones de fuentes,1 empaquetado,3 comprobaciones obligatorias del artefacto,4 escenarios del paquete y1 recorridoHTTP:98/100 previstos. TypeScript y ESLint dirigido son comprobaciones estáticas adicionales. No se modifican bases de datos de usuarios ni se usan datos financieros reales. No hay cuenta de prueba vacía designada ni recorrido autenticado en dispositivos físicos; no se declara aprobado.

## Pendientes concretos

- Obtener y comprobar el Formulario482, sus traslados, instrucciones y redondeos finales2026, así como los parámetros oficiales CT2026. Se mantiene el cálculo revisado y no una radicación oficial certificada.
- Retiros IRA con base exenta distinta de cero, retenciones, elecciones preferenciales, conversiones, prepago, propósitos especiales o penalidad por retiro temprano necesitan separar bruto/neto/base y su evidencia. No se habilitan con importes supuestos. Las sucesiones y fideicomisos tampoco se presentan como beneficiarios individuales ya admitidos.
- Continúan los límites específicos de otros regímenes especiales documentados en las etapas anteriores: residencia parcial, decretos/exenciones especiales, disposiciones de activos y calendarios que requieren evidencia, entre otros. No se declara terminada toda modalidad contributiva.
- La autorización del propietario no es un pendiente ni un bloqueo. Los límites descritos son documentación/reglas o recorridos todavía no verificados.

Pendiente añadir los identificadores de publicación y resultados del paquete final.

Paquete final:pr-2026-ira-ordinary-12f7589e3ed2,24075381bytes. Se conservaron todos los módulos ajenos y los alias del service worker. Las3 comprobaciones obligatorias y4 escenarios del paquete aprobaron; TypeScript y ESLint dirigido aprobaron sobre la fuente final. Conteo conservador antes deHTTP:97/100; no hay más pruebas de código previstas. Pendiente únicamente entrega y verificaciónHTTP de esta publicación.

Entrega efectiva confirmada:versión198, https://edumoney-web.diegoluissantospabon.chatgpt.site . Coinciden los36 recursosHTTP del manifiesto final; HTML y service worker revalidan. FuenteApp 564ab907498d79690d01ada7bb53024c3f8caf48; fuenteSite c8ac94d8b86f46b158170d18273e262c42e27dd8. Conteo final conservador98/100. Se conserva la audiencia pública y no se publica otra aplicación ni se modifica el proyecto nativo. No hay aprobación adicional pendiente del propietario.
