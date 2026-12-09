# EduMoney: entrega consolidada de negocio y orientación — 9 de diciembre de 2026

## Alcance autorizado

Se suspende la preparación de planillas en EduMoney. Se conserva IRA y toda la contabilidad, nómina, obligaciones, documentos, informes y funciones existentes. No se modifican datos de usuarios durante el desarrollo. No se envían pagos bancarios, formularios ni mensajes a Hacienda.

## Separación de Planillas

Se creó el repositorio Git independiente `/workspace/Planillas`, desde el código fuente anterior `b5fdfbb4fe6fbf02f91011725b78a2bae63ee522`. Tiene objetos propios, sin alternates ni dependencia del repositorio EduMoney. Su README y PLANILLAS_ORIGIN.json documentan origen y estado congelado. El historial conserva toda la evidencia, con sparse checkout para ahorrar disco; `git sparse-checkout disable` materializa todos los archivos. No contiene registros financieros de usuarios. No existe todavía un remoto GitHub Planillas: el conector disponible no ofrece creación de repositorios. Esa limitación no impide preservar el trabajo ni separar los accesos de EduMoney.

En EduMoney la ruta anterior conserva compatibilidad, pero abre los registros para el contable; se retiró el acceso a preparar planillas. Las bibliotecas compartidas necesarias para IRA y otras funciones siguen presentes. No se borraron tablas ni registros históricos.

## Cuentas por pagar

Nuevo flujo dentro de Negocio, reutilizando proveedores, relevos, lectura protegida de fotos, almacenamiento cifrado, movimientos, reservas, asignaciones y respaldos existentes. Incluye alta de proveedor en la propia factura, referencias, fechas, desglose, documentos, recurrencia, vencimientos previstos que requieren confirmación, abonos, bruto/neto/retención, historial, reversión antes de entregar retención, registro de entregas realizadas y CSV para el contable. Leer una foto, crear una factura o prever un vencimiento no registra un pago.

La regla ordinaria PR2026 procede del formulario oficial480.6SP2026 y del Código verificados el9de diciembre; no presupone que todos los proveedores están sujetos. Revisa clasificación, relevos, vigencia e historial anual por pagador/proveedor. Separa bienes, IVU y reembolsos. Descuenta los primeros$500 anuales una vez y usa10% ordinario o el relevo parcial6% cuando corresponda. Empleados, no residentes, clasificaciones desconocidas, reglas fuera de vigencia e historial incompleto no reciben un cálculo automático certificado. Una retención real diferente puede registrarse expresamente con motivo, conservando discrepancias pendientes.

Configuración permite programar reglas propias por negocio/jurisdicción, tasa, base, exención y vigencia, aplicadas a pagos futuros. Cada pago guarda su regla y versión; la configuración del usuario no se presenta como verificación gubernamental. No se investigaron los50estados.

Los pagos y reservas son atómicos, serializados e idempotentes. Las correcciones fuera del módulo se bloquean para no desconectar factura/retención. Las reservas retenidas no son dinero libre para gastar. La entrega reduce la reserva y registra salida de efectivo, sin crear otra factura deducible.

## Orientación de gastos

Se reutiliza el sistema existente con preguntas personales/comerciales, distinción personal/negocio/mixto, reembolso, propósito y evidencia. Es orientación de posible deducibilidad: no calcula una deducción, ahorro contributivo ni prepara planillas. PR2026 usa el Código vigente; años no verificados permanecen pendientes. Criterios propios conservan jurisdicción, referencia y versión y se distinguen de fuentes oficiales. No se envía el perfil familiar al lector. La política de fotos personales temporales y comprobantes de negocio cifrados no cambia.

## Configuración y conservación de la Web

Preferencias generales de bandeja y avisos se concentran en Configuración. Proveedores, formularios, condiciones, recurrencia y pausa/reanudación individual permanecen en Facturas. El empaquetado preserva la clase Web del libro, sus exportaciones de cuentas y métodos no afectados, los controles publicados de acceso/recuperación/push y la pantalla de Facturas con búsqueda, calendario y vínculos existentes. No se cambian fórmulas monetarias, servidor, PWA, sincronización ni claves. La actualización requiere la acción habitual del usuario; no borra IndexedDB ni recarga formularios por fuerza.

## Validación y límites

Se registra cada ejecución, incluidas repeticiones, en evidence/edumoney-business-release/validation.json, sin suite general ni CI y dentro de100casos. TypeScript y ESLint dirigidos son obligatorios. Las pruebas SQL usan datos ficticios en memoria. Se verifica también el JavaScript empaquetado, no solo el fuente. No se dispone de una cuenta vacía designada para recorridos autenticados ni de dispositivos físicos iPhone/iPad/Android; no se presentan como aprobados. La falta de control de navegador en este entorno se informa separadamente de la validación de artefactos y recursos HTTP.

Cierre previo a publicación: TypeScript y ESLint aprobados;6casos finales del paquete y3verificaciones obligatorias de dashboard/lector/PWA aprobados. La prueba adicional de serie terminada pasó. Build `edumoney-business-workflow-5c8cbf770d3e`,28,148,388bytes, profundidad máxima de deltas8 sin cambiar el límite. El informe conserva los intentos fallidos de instrumentación y su corrección; no se ocultan como aprobados.
