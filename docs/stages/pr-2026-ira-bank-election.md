# IRA2026: elección preferencial de interés bancario

## Fuentes

CódigoPR revisión impresa28 mayo2026, SHA2562551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
1081.02(d)(1)(B)/(E): interés elegible, tasa10% post2018 y elección anterior al pagoIRA.1023.04(b)(1)(C) permite la elección al efectuar pago/distribución deIRA, no se impone por analogía el15abril del caso bancario general.1023.04(b)(1)(D) excluye al retener hasta25USD por trimestre de institución/cuenta seleccionada después2018; otras instituciones retienen sobre total.1031.02(a)(3)(K) exclusión anual100 por titular, coordinada con otras cuentas.1023.04(a)(2)/(3) elección normal/exceso retenido, no se convierte la retención en obligación irrevocable.

Instrucciones oficiales2025F ParteI ColumnaE/FF yA2 como evidencia de mecanismo, sin mapear líneas a2026:
https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf
SHA2569afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69.
InterésIRA se lleva aFF; retención se acredita,AGI/prorrateo y comparación de tasa menor se mantienen. La exclusión reduce ingreso tributable, no añade100USD a fondos ni equivale a un ahorro contributivo fijo.

## Alcance implementado

Propio titular60+, IRA deduciblePR, distribución cuya parte tributable certificada consiste íntegramente de interés bancario elegible. Base asignada, elección previa y retención/remisión documentadas; no conversión/herencia/exceso. Nueva categoría pr-bank-interest dentro del mismo selector/revisiónIRA, no nueva sección o botón financiero. La revisión anual bancaria existente se reutiliza; clase de retención derivada de categoría, sin elección ordinaria simultánea. Campos trimestrales solo aparecen si hubo exclusión al retener.

67200 valida la evidencia de elección y el trimestre;66200ordinary.11 conserva todo el circuito de bruto/base/neto/versiones/retención registrada. No hay nueva fórmula de dinero disponible ni asiento financiero. Marca tasa1000 para el motor compartido10/15 después de la exclusión anual existente. Datos previosC/D/ordinarios se conservan; cambiar categoría invalida confirmaciones y mantiene importes/documentos de elección. Importe al origen cero requiere confirmación, no se presupone.

La exclusión anual se asigna una vez por titular entre todas las distribuciones y otras cuentas, con revisión de reparto cuando corresponde. La exclusión al retener se comprueba por trimestre del pago contra25USD; se suman todos los retiros bancarios incluidos del mismo titular/trimestre y la cantidad certificada fuera de ellos. Las referencias de institución seleccionada y cantidades externas deben concordar entre revisiones. Un comprobante vigente y confirmación de trimestre completo respaldan la selección. Límites vienen del motor, no del usuario. Las cantidades introducidas son hechos certificados, no límites contributivos manuales.

La retención real puede ser mayor al10% del interés anual después de exclusión: se conserva el pago real y se calcula el saldo anual, sin cobrar ni acreditar dos veces. Si toda la parte tributable desaparece por exclusión, no se pierde la retención ya pagada ni se crea un depósito bancario de reintegro.

## Validación y presupuesto

85 ejecuciones de código, todas aprobadas:23 casos nuevos de elección/exclusión/trimestres/categoría/fechas/neto/retención,62 regresiones(21elecciónC,21pensionadosD,15exclusiónanual,5SQLite/restauraciónincluyeC/D/banco). Comprueba múltiples pagos en un trimestre y trimestres distintos, referencia de banco incompatible,25USD agregados/exclusión externa,100USD anual único, uso previo, comprobantes vigentes, tipo bancario puro, elección ordinaria incompatible, retención manual sin duplicado,edad y redondeos pendientes. TypeScript/ESLint dirigidos finales ydiffcheck aprobaron. Sin CI ni suite general.

Ejemplos sintéticos:interésIRA5,000USD+pensión tributable15,000USD,exclusión100 y retención500 =>contribución476.56 y sobrepago23.44. Con25 excluidos al retener =>retención497.50/sobrepago20.94, misma exclusión anual100. InterésIRA50,000USD+pensióngravad15,000USD =>elección preferencial menor,contribución5,151 y pago151 trasretención5,000. Solo interés100USD,retención10 y exclusión100 =>obligación0/sobrepago10, sin ingreso financiero nuevo. Respaldo conserva fondos y movimientos iguales.

4 contrastes de fuentes/arquitectura suman89/100 antes de pack; reservar1pack,3artefacto,4paquete/PDF y1HTTP:98/100 siHTTP no se repite. Mantener el máximo100 contando repeticiones. No nuevas pruebas sin causa. Sin cuentas reales niQA autenticada/dispositivos físicos; esto no certifica navegador físico. PWA/manual,cap8/guard32,revisión mensual/owner-only intactos.

## Pendientes reales

Distribuciones mixtas bancarias/no bancarias requieren componentes y conciliación propios, no se finge que banco puro cubre todo. Menores60/beneficiarios preferenciales,conversiones,CO/separada y otras coberturas delledger siguen desarrollo interno. Documentos finales4822026/CT/redondeos/certificación no completamente verificados son externos separados. Continuar trabajo independiente y no declarar objetivo terminado por este bloque.

Paquete final pr-2026-ira-bank-election-851e8f2ba99c: Worker27,252,171bytes, profundidad8 sin elevarguard32. Aprobaron3 comprobaciones del artefacto y4 empaquetadas(PDF no radicado incluido);97/100 antes deHTTP. Módulos ajenos ySWalias preservados.

## Publicación218 verificada

Appd708e88; Siteae2c8d053beddb534a2f08d3195930e52b436628. Versión218 appgver_f1403346b62c8191926719fe12fe9a89. Deploymentappgdep_6b183abe5b64819192efa8b6b998db91 succeeded. PrimeraHTTP detectó/index.html no coincidente durante publicación; segundaHTTP36/36 SHA/caché correctos. Evidenciahttp.json/attempts.json. Conteo final99/100, ambasHTTP incluidas. SinQA autenticada/física ni declaración de cobertura completa. Continuar conversiones/otras coberturas internas.
