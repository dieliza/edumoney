# Puerto Rico2026: diferimiento IRA por compra de primera residencia

Continuación autorizada después de publicar la versión199. Bloque sustantivo distinto de la separación de base: regla especial de primera vivienda, conservación de obligaciones entre años y protección de concurrencia. El bloque anterior permanece cerrado en89/100; no se traslada ninguna prueba entre bloques.

## Alcance implementado

Compra de primera residencia principal localizada en Puerto Rico, con IRA deducible cualificada, propio titular, distribución totalmente destinada a la compra en15 días calendario, retención y base exenta cero confirmadas. Se comprueban transferencia/versiones, certificación al fiduciario, contrato de opción sometido al fiduciario y escritura vigente con la parte del precio pagada conIRA y la referencia de la cuenta. No se guarda otro número bancario en los hechos de revisión. Los importes se concilian con los movimientos existentes y el totalIRA que consta en la escritura. Copias con el mismoSHA no permiten duplicar ese total. La residencia no puede haberse dispuesto hasta el cierre del año revisado.

No es una exención permanente: el reconocimiento como ingreso ordinario se difiere hasta vender o disponer de la residencia, incluso si la disposición no produce ganancia. No se importa un límite federal ni un requisito federal de dos años. Las distribuciones con base exenta distinta de cero, construcción y disposiciones en el mismo año quedan pendientes de su tratamiento específico; no se presentan como compras simples admitidas.

## Persistencia y protección financiera

Se reutilizan tax_closures y tax_closure_events. No hay tabla financiera nueva, transferencia nueva, ingreso contable nuevo ni modificación de saldos. La revisión original y sus correcciones quedan en el historial vigente. Al abrir un año posterior se recupera la obligación potencial pendiente, incluso si se retiró del último borrador. Versiones repetidas se deduplican por retiro; cambios de titular, propiedad, importe o evidencia provocan revisión, no dos ingresos automáticos. Una evidencia histórica ilegible también queda pendiente.

El cálculo posterior no puede continuar silenciosamente con una obligación anterior sin revisar. No se ha implementado un cálculo de disposición de residencia ni se activan reglas de2027: esa modalidad permanece pendiente y el sistema lo indica. No se interpreta una edición del borrador como revocación oficial del tratamiento ante Hacienda. Los hechos incompletos pueden conservarse como borrador sin declararlos una radicación.

La validación de fuente dentro de la transacción también comprueba los expedientes posteriores: un cambio de diferimiento ocurrido después de abrirlos impide guardar una versión obsoleta. Se conserva la forma anterior de las fuentes2025 y la ausencia de proyecciónIRA para2027; ese año solo recibe el aviso histórico cuando corresponda. La interfaz y elPDF usan los componentes existentes y muestran ingreso diferido, sin convertirlo en ahorro contributivo ni en saldo disponible.

## Fuentes oficiales

- Código deRentas Internas, revisión impresa28 mayo2026, §1081.02(d)(6), páginas508–509 impresas. https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . Consultado en la investigación inmediata anterior y aplicado a este bloque; no se identifica el año del nombre del archivo con su revisión impresa.
- Reglamento8299, artículo1081.02(d)-6(a)–(d), páginas24–26 impresas. https://hacienda.pr.gov/sites/default/files/8299.pdf . Reabierto y leído en este bloque. Exige contrato de opción de compra o contrato de construcción, residencia enPuertoRico, destino íntegro en15 días y reconocimiento al disponer. Su ejemplo excluye la base exenta del ingreso diferido futuro; por eso la ruta inicial exige base cero numérica verificada y no presume que todo saldo de unaIRA será ingreso futuro.

## Validación

87 ejecuciones de código consumidas antes de empaquetar:18 iniciales de diferimiento;3 de documentos pendientes/ingreso previamente vinculado;5 fallidas por variable local sombreada;6 de persistencia;5 fallidas durante la corrección incompleta del nombre de esa variable;7 dirigidas aprobadas después de corregirlo y añadir requisitos reglamentarios;6 de persistencia repetidas;33 de integración (32 aprobadas y1 discrepancia de forma de fuente2027);1 repetición aprobada tras conservar la forma anterior;2 repeticiones aprobadas de persistencia/concurrencia;1 comprobación de base exenta distinta de cero. Total76 aprobadas y11 fallidas durante desarrollo, con las correcciones dirigidas finales aprobadas. No se publicó ninguno de esos fallos.

La investigación deReglamento consumió3 comprobaciones (abrir, localizar y leer el artículo). Se reservan1 empaquetado,3 comprobaciones obligatorias,4 escenarios del paquete y1 recorridoHTTP:99/100 previstos. TypeScript yESLint dirigido se ejecutan sobre la fuente final. No se ejecuta suite general niCI ni se reinicia el contador por los fallos.

No se utilizaron cuentas ni datos financieros reales. No hay cuenta vacía designada para recorridos autenticados y no se certifican dispositivos físicos. Siguen pendientes la documentación/formularios finales482 yCT2026 aún no verificados y las demás modalidades especiales documentadas. La autorización del propietario no es un bloqueo.

Pendiente registrar paquete y entrega efectivos.

Paquete final verificado:pr-2026-ira-home-e456db885316,24084776bytes. Aprobaron las3 comprobaciones obligatorias y los4 escenarios empaquetados: diferimiento documentado sin movimiento financiero nuevo, requisitosPR/contrato, retención histórica con bloqueo del cálculo posterior yPDF. Se conservaron los módulos ajenos y los alias dePWA. TypeScript yESLint dirigido aprobaron sobre la fuente final. Conteo conservador antes deHTTP98/100; no se ejecutarán más pruebas de código de este bloque.

Límite adicional: el cierre ordinario exige fuentes imponibles/revisadas para su cálculo. Un expediente compuesto únicamente de un retiro diferido, sin otras fuentes de ingreso, no se certifica aquí como recorrido completo; esa ruta y la liquidación posterior de la vivienda quedan pendientes. No se añade una fuente ficticia para dar por completado un cálculo fuera de alcance.

Entrega confirmada:versión200, https://edumoney-web.diegoluissantospabon.chatgpt.site . Los36 recursosHTTP coinciden con el paquete final; HTML y service worker revalidan. FuenteApp 1531fc3a13ae9853ae82b4d315c131921b08e9ce; fuenteSite 5bf41ce45f412c96543c1f05b38ea36b907716ba. Conteo conservador final99/100. Se conserva la audiencia pública. No se alteran registros financieros de usuarios ni se publica una versión nativa.
