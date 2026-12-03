# PR 2026: ahorro educativo y coordinación de aportantes

3 de diciembre de 2026, continuación de `fc26963`, rama `feat/pr-2026-tax-completion`. Implementación de cálculo candidato y conexión al expediente existente; sin activar reglas ni publicar cambios en EduMoney Web. No crea cuentas, botones, tablas, transferencias o gastos. Tampoco modifica el saldo disponible ni consulta cuentas de otros usuarios.

## Fuentes oficiales

- [BI RI 26-06 de Hacienda](https://hacienda.pr.gov/publicaciones/boletin-informativo-de-rentas-internas-num-26-06-bi-ri-26-06), sección C, Formulario 480.7B, consultado directamente: confirma para 2026 el máximo de **1,000 por año**, remite a 1033.15(a)(8), 1081.05 y Ley 178-2025. La página identifica publicación 12 de noviembre de 2026; el PDF firmado lleva fecha de 10 de noviembre. No se confunde esta informativa con el 482 final.
- [Código publicado por Hacienda](https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf), revisión impresa 28 de mayo de 2026, SHA-256 ya verificado `2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f`: 1033.15(a)(8)(A)–(F), página impresa 181; 1081.05, páginas 524 y siguientes según la paginación impresa del artefacto. El inciso F sustituye el importe anterior de 500 desde años comenzados después de 2024; no se reutilizó el límite antiguo del inciso B.
- Se revisaron relación familiar, límite por beneficiario, orden de registro/certificación, edad de 26, seguro de vida y aportaciones después del cierre. Para aportaciones patronales, 1081.05(a)(4) exige coordinar el tratamiento salarial; no se convierte automáticamente en una segunda deducción.

Estos son candidatos con fuente y versión `PR-INDIVIDUAL-2026-education.1`. No sustituyen la revisión completa de vigencia, la aprobación del propietario ni el paquete final 2026.

## Cobertura implementada

`pr-2026-education.ts` trabaja con el `TaxSnapshot` existente y hechos revisados:

- Agrupa cuentas de aportación educativa PR y Mi Futuro por beneficiario. El límite de 1,000 no se multiplica por cuentas, instituciones, aportantes o declarantes conjuntos.
- Asigna capacidad siguiendo el orden de registro **certificado**, sin inventarlo a partir del orden del arreglo o de fechas bancarias. Exige revisión de todas las cuentas/aportantes relevantes; si no puede verificarse, el resultado queda pendiente.
- Las cantidades de aportantes externos se sustentan en evidencia institucional que el usuario ya posee. Consumen capacidad, pero no se suman a la deducción del declarante. No se solicitan ni consultan nombres, credenciales o libros financieros de otros usuarios; los identificadores de declarante/movimiento externos deben ser nulos.
- Verifica relación del aportante declarante con el beneficiario: hijo, hasta tercer grado de consanguinidad o segundo de afinidad. Si el beneficiario cumple 26 durante 2026, no genera deducción en esta ruta. No importa reglas federales de 529 ni investiga estados.
- Exige que la aportación propia ya exista como transferencia hacia activo y concuerde con el importe y versión del libro. No se convierte una entrada de ingresos o un gasto de consumo en aportación deducible. Registrar como consumo queda pendiente de conciliación, sin cambiar el registro automáticamente.
- Requiere revisar que sea efectivo personal que no se haya deducido previamente, por ejemplo mediante reducción del salario sujeto a contribución. Aportaciones patronales y conciliación de nómina no se calculan por inferencia.
- Saldos iniciales, rendimientos, depósito inicial gubernamental y traslados no se transforman en nuevas aportaciones deducibles. Retiros/correcciones requieren revisión específica, sin inventar un neto automático.
- La ruta calcula efectivo ordinario íntegramente elegible antes del límite. Primas de seguro y elegibilidad parcial quedan pendientes: no se inventa cómo repartirlas cuando se agota el límite. No se presentan como cero elegible confirmado.
- Detecta eventos, líneas de certificado u órdenes duplicados, transferencias activas ambiguas, versiones antiguas, evidencia eliminada/sustituida, falta de cualificación y cantidades inválidas. Una declaración anual puede sustentar varias líneas distintas si su vinculación y registro fueron revisados.
- Los aportes de 2027 atribuidos a 2026 no se rechazan como legalmente imposibles: quedan pendientes de comprobar plazo/posible prórroga conforme a 1033.15(a)(8)(E). No se inventa una fecha de radicación futura.

## Integración y protección contra duplicados

`preparePr2026ControlledCase` incorpora la deducción educativa una vez, comprueba radicación individual/conjunta y bloquea volver a incluirla en la deducción genérica adicional. La coordinación con el Anejo A detecta reutilización del pago. La conciliación de créditos bloquea el certificado ya usado como deducción cuando hay importe efectivamente deducido.

La salida distingue capacidad total asignada, asignación de terceros y deducción de cada declarante. El campo de asignación por evento se lee junto a `owner`: una asignación externa no es una deducción reclamada en la planilla del usuario. Los comprobantes propios completamente desplazados por el límite no se marcan como deducidos ni ya utilizados.

Los movimientos permanecen intactos: una transferencia no vuelve a contarse como ingreso o gasto, ni se descuenta nuevamente del balance. Se conservan `productionEnabled:false`, `filingReady:false`, `finalAmountCents:null`.

## Casos independientes

1. Misma persona aporta 400 a una cuenta educativa y 800 a Mi Futuro del mismo hijo: deducción candidata total 1,000; asignaciones 400 y 600. Las dos transferencias reales permanecen 400 y 800; el exceso no se borra ni se devuelve ficticiamente.
2. Otro pariente ya tiene 300 registrados/certificados; el declarante aporta 800 después: deducción propia candidata 700. Los 300 externos no se convierten en deducción propia ni en ingreso del usuario.
3. Dos declarantes conjuntos aportan al mismo beneficiario: uno recibe asignación 400 y el otro 600, total compartido 1,000, no 2,000.
4. AGI revisado 50,000; exención personal 3,500; deducción educativa 1,000; sin otras deducciones: base regular 45,500. Tabla candidata 4,430 × 92% = **4,075.60**. La deducción de 1,000 no se presenta como ahorro contributivo de 1,000. En este ejemplo la diferencia respecto al mismo caso sin esa deducción sería 230, sin afirmar una liquidación aprobada.

## Verificación y pendientes

**100 casos ejecutados, todos aprobados**: 25 nuevos y 75 regresiones de Anejo A, IRA/exenciones, pensiones, CBA, negocios, conciliación, expediente anual y cálculo 2025. Se respetó el máximo de 100; no ejecutar suites generales o CI adicionales en este bloque. Los casos omitidos por filtros no se contabilizan como ejecutados/aprobados. Evidencia: `docs/stages/evidence/pr-2026-education/execution.json`.

TypeScript y ESLint de los archivos modificados pasan. ESLint general conserva 116 errores y 41 advertencias ajenos a estos cambios. No hubo pruebas de navegador o dispositivos físicos, publicación ni uso de registros reales.

Quedan pendientes: tratamiento patronal completo y conciliación con nómina; anualidades/seguro y elegibilidad parcial; retiros, devoluciones/correcciones; aportaciones después del cierre con plazos/prórrogas verificadas; validación del registro entre instituciones cuando la evidencia no cubre todos los aportantes; otras deducciones/anejos especiales, precisión/redondeo y documentos oficiales finales, revisión de vigencia y aprobación/activación con pruebas de cuenta vacía. La ausencia de formulario final no es la única causa de esos pendientes; hay programación y comprobaciones propias por completar.
