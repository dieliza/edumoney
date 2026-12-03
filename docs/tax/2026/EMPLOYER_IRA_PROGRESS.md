# Coordinación patronal e IRA en la planilla de Puerto Rico — 2026

3 de diciembre de 2026. Continuación de 0c61623 en feat/pr-2026-tax-completion. Solo código candidato, sin activar reglas reales ni modificar la Web v182. Se registra expresamente el alcance solicitado: planilla de Puerto Rico; no se implementa planilla federal, ni se investiga el resto de jurisdicciones.

## Fuentes oficiales

- CC RI 26-03, documento fechado 19 de febrero de 2026, página Web publicada el 20: https://hacienda.pr.gov/node/5791 . Su PDF se descargó, extrajo y comprobó; URL y SHA-256 en docs/stages/evidence/pr-2026-employer-ira/official-source.json. Contiene límites para 2026, incluidos $15,000 para plan cualificado solo en PR, $22,500 en la coordinación indicada para plan dual y $1,500 de aportación adicional no federal.
- Código de Hacienda ya preservado: 1081.01(d)(7)(A)(i)–(iv), (C)(i)–(ii), páginas impresas 489–491, y 1033.15(a)(7)(H), pp. 179–180. La aportación IRA del cónyuge no consume el límite propio del participante; el catch-up cualificado se separa del límite ordinario. La referencia federal se usa porque estas disposiciones de PR la incorporan, sin calcular una planilla federal.
- No se usa el límite histórico $22,000 de las instrucciones 2025 ni se traslada directamente $24,500 federal al límite PR del plan dual. No se extienden reglas de empleo federal, regímenes mixtos o modalidades especiales sin revisión específica.

## Implementación

pr-2026-employer-ira.ts coordina la revisión del plan con la IRA. Recibe hechos revisados y certificados existentes/versionados: propietario, tipo de plan, aportaciones ordinarias, adicionales por edad, total certificado del empleado y revisión de que aportaciones patronales/after-tax no estén mezcladas en ese total. No permite al usuario editar límites.

Agrega todos los planes de una misma persona antes de aplicar límites. La ruta implementada admite planes de aportaciones en efectivo o diferidas cualificados solo en PR o duales, sin mezclar ambos regímenes. Si faltan personas, certificados, versiones, cualificación o conciliación de importes, no retorna un resultado parcial utilizable.

En el plan dual, el espacio candidato para IRA propia es el menor entre $7,500 y el remanente del límite coordinado $22,500 luego de aportaciones ordinarias. Las aportaciones adicionales ordinarias cualificadas de hasta $1,500 desde edad 50 quedan separadas según la regla PR, sin importar el catch-up federal. En la ruta PR-only se revisa el límite ordinario $15,000 y se conserva por separado el límite IRA. Siguen aplicándose ingreso elegible, edad 75, aportación propia y reglas de deducción IRA previamente implementadas.

La revisión está integrada en la misma hoja de deducciones y el cálculo controlado existente, incluida la planilla conjunta. El snapshot utilizado siempre es el de la preparación, sin permitir otro conjunto documental inyectado desde la hoja. La deducción IRA no vuelve a descontar aportaciones ya tratadas en nómina. Un exceso de aportación al plan bloquea el cálculo hasta revisar su tratamiento en el ingreso; no se modifica AGI, movimientos ni balances de forma automática.

También se bloquea reutilizar un certificado de plan patronal como soporte de deducciones por préstamos, educación o siniestros sin revisión específica del documento compuesto. No se duplican pantallas, botones ni funciones financieras.

## Ejemplos controlados

1. Plan dual ordinario $20,000 e IRA propia $7,500: espacio candidato IRA $2,500, no $7,500. Un cónyuge que aporta $7,500 a su propia IRA conserva su revisión separada; no se resta esa aportación del límite propio del participante.
2. Plan dual $20,000 más catch-up cualificado $1,500 a edad 50: espacio candidato IRA sigue $2,500; el adicional no se vuelve a restar del límite ordinario.
3. AGI revisado $50,000, IRA deducible $2,500 y exención individual $3,500: base $44,000. Tabla candidata $3,430 + 25% × $2,500 = $4,055; reducción candidata 92% = $3,730.60. No se vuelve a restar $20,000 de nómina ni se anuncia saldo oficial a pagar/reintegrar.

## Pruebas y límites

94 ejecuciones Vitest (55 iniciales, una repetición dirigida y 38 posteriores), con 93 aprobadas y un esperado inicial corregido. Los 93 casos distintos terminaron aprobados: 27 nuevos y 66 regresiones. El esperado inicial del ejemplo integrado estaba mal calculado; se verificó la aritmética manual anterior y se corrigió a $3,730.60 sin cambiar el motor.

Se cuentan conservadoramente tres verificaciones/variaciones adicionales (segunda rama del caso compuesto, recuperación/comprobación de PDF oficial y aislamiento de imports): 97 escenarios, bajo el máximo de 100; sin suite general ni CI. TypeScript y lint dirigido pasan. Lint general conserva deuda previa que se registra en execution.json. No se ejecutó navegador ni dispositivo físico.

## Pendientes

- Tratamiento en PR de participantes de planes auspiciados por el gobierno federal, combinaciones de regímenes, otras modalidades y excepciones. Esto no significa preparar una planilla federal.
- Certificados mixtos o correcciones/excesos que exijan reconciliar ingreso de nómina y otras limitaciones del plan; no se declaran resueltos por esta coordinación ordinaria.
- Separada/CO, demás créditos y anejos pendientes, documentos finales/mapeos 2026, equivalencia con resultados oficiales, aprobación exclusiva del propietario y validación autenticada antes de cálculos reales.

La revisión oficial sigue siendo mensual. No se alteraron aprobación de reglas, servicios, bases de datos, dashboard, login, lector, balances ni transferencias.
