# Puerto Rico2026: ventas ordinarias de valores a corto plazo

Extensión del expediente anual existente, sin nueva sección de navegación ni registros financieros. No completa la preparación contributiva integral ni radicación oficial.

## Regla y alcance

Código de Rentas Internas de Puerto Rico según enmendado, documento oficial consultado8 diciembre2026:
https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf
SHA256:2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f. La revisión impresa indica28 mayo2026; no se deduce vigencia del nombre del archivo.

Secciones1034.01(a)(1),(2),(b),1034.02 y1034.03: clasificación y periodo de posesión, base ajustada, importe realizado menos base. El alcance activado es venta en efectivoUSD en2026 de valores cotizados fuera de retiro/negocio, posesión no mayor de un año, ganancia no negativa, sin retención, pérdidas ni arrastres. El aniversario exacto de un año es corto plazo. Costos de venta certificados reducen el importe realizado una sola vez.

Secciones1021.03(a)(3)(B) y1061.01(b)(2)(B): opción de cómputo separado y cónyuges viviendo juntos que radican por separado atribuyen ganancias pasivas de capital por mitad, aunque el documento indique un solo titular. La titularidad registral permanece trazable; no se convierte en atribución contributiva exclusiva.

## Integridad

Cada línea identifica documento y versión, lote, fechas, base, gastos, bruto y revisión de propiedad. Si existe ingreso financiero por precio de venta o solo ganancia, se concilia y reutiliza; el importe financiero original no se cambia. Si no existe, se crea únicamente una vista de cálculo con efectivo0, nunca un ingreso en MoneyStore. La informativa del corredor se concilia por bruto/neto/documento/enlaces antes de proyectar la ganancia. Duplicados por línea/SHA y versiones obsoletas quedan pendientes. Guardado atómico y respaldo usan mecanismos existentes, sin migración de esquema.

La ganancia no constituye remuneración elegibleIRA. Se integra al ingreso ordinario y a los cálculos existentes; no se aplica beneficio salarial a ganancias positivas. No se ha activado combinación con negocios, pérdidas, largo plazo, conversionesIRA, herencias/donaciones, opciones, ventas en corto, partes relacionadas, decretos ni inmuebles. Esas coberturas necesitan su propio desarrollo, no solo documentos externos.

## Validación

29 casos unitarios nuevos y2 SQLite reales: ganancia/cero, fechas, evidencia vigente, conciliación de ingresos existentes, informativa, cónyuges y retención de pensión ya registrada; guardado/restauración conserva un ingreso y su efectivo original; documento obsoleto rechaza guardado sin eventos parciales.49 regresiones de cónyuges/IRA bancaria aprobadas. Total hasta validación del código:80 ejecuciones. TypeScript yESLint dirigido aprobados. Se reservan comprobaciones del paquete yHTTP antes de declarar publicación.

Sin cuenta vacía designada, no se realizaron recorridos autenticados ni pruebas físicas en dispositivos. No se utilizaron cuentas reales.482 final2026,CT2026, redondeos oficiales y certificación permanecen pendientes de verificación; no se atribuye aprobación aHacienda.

Paquete final aprobado:pr-2026-capital-short-e09813b6d1e2, Worker26,873,525bytes, máximo8 capas sin materializaciones nuevas. Tres escenarios obligatorios de actualización/dashboard/lectorPWA y cuatro escenarios empaquetados de capital/ingreso existente/alcance/PDF aprobaron. Con80 ejecuciones de código,4 comprobaciones de fuentes,1 empaquetado y7 comprobaciones del artefacto son92/100; se reserva1 recorridoHTTP para93/100. Sin suites generales niCI. TypeScript final sin errores;ESLint dirigido sin avisos. Pendiente registrar publicaciónHTTP real.

Entrega confirmada:versión209, deploymentappgdep_6b1813a56fc8819181d0aac5491d4ddf succeeded; los36 recursosHTTP coinciden con susSHA256 y HTML/SW son revalidables. App e853558; Site ff51767ad7d4277125b219ea6f482d814c15b5e4. Total final conservador93/100. El objetivo contributivo permanece activo: largo plazo/pérdidas y tratamientos especialesIRA todavía requieren desarrollo interno. No se solicita otro permiso para continuar.
