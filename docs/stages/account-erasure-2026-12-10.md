# Eliminación de cuenta y copia vinculada del servidor

Continúa el flujo de solicitud/revisión existente, sin agregar administradores. Ningún borrado real se ejecuta durante preparación, pruebas o publicación. No se alteran balances ni se elimina un registro financiero individual.

## Operación explícita

El usuario solicita ELIMINAR CUENTA. El propietario revisa la solicitud existente y escribe ELIMINAR seguido de su UUID para ejecutar. El destino procede de la solicitud del servidor, nunca de un userId proporcionado por el cliente. Se protegen el propietario y las cuentas con metadatos administrativos verificados. No se concede autorización por user_metadata.

Estados: pending → reviewing → erasing → server_erased. Antes de cualquier borrado se guarda erasing y se deshabilita el acceso. Se revocan sesiones, se elimina la copia de cuenta vinculada y su clave del servidor y después se elimina efectivamente el usuario de Auth. Solo se registra server_erased después de verificar ausencia de la identidad y respuesta válida de almacenamiento. Un fallo conserva erasing para reintentar; nunca informa que todos los datos siguen intactos tras un borrado parcial.

La copia se identifica mediante exactamente la derivación HMAC de accountPairingCode. Un diario mínimo guarda solo su hash antes de retirar la clave. Los marcadores impiden regenerar el espacio de cuenta o subir/leer otra vez mediante el antiguo código de sincronización. Una subida que ya estaba en curso comprueba otra vez la revocación después de guardar y retira el contenido. Reintentar no necesita recuperar la clave ya eliminada. El objeto sincronizado se sustituye por un marcador vacío: cambia la versión atómica para impedir tanto una subida con el ETag antiguo como una creación concurrente. Se verifica que no conserva contenido financiero. No se enumeran ni eliminan respaldos ajenos.

El endpoint de almacenamiento se limita al tenant actual y verifica la identidad confirmada y app_metadata del propietario en Auth antes de tocar R2. La clave service_role permanece solo en la función existente de Supabase. El Worker recibe el bearer del propietario y los identificadores de solicitud/destino, sin documentos ni datos financieros. Se usan las credenciales y el RPC de revocación existentes.

## Alcance explícito y pendientes legales

server_erased significa cuenta de Auth y almacenamiento vinculado de esa cuenta eliminados del servidor. NO significa borrado de copias locales, exportaciones, respaldos manuales independientes, registros históricos de otros servicios ni retención de un proveedor externo. Las copias manuales se enlazan por secretos aleatorios que el servidor no puede atribuir retrospectivamente a una cuenta; no se inventa esa asociación ni se borra por aproximación. Los dispositivos desconectados no reciben una orden de borrado remoto. La interfaz y la página pública explican estas limitaciones.

Se conservan identificadores mínimos de solicitud/revocación para reintentos y bloqueo de enlaces antiguos. Falta definir la política/plazo definitivo de conservación y el tratamiento de registros externos que deban conservarse; no se certifica el requisito completo de privacidad de Apple/Google por este bloque. No se generan mensajes de correo reales ni una notificación de borrado no comprobada. No se inventan nombre legal o contacto.

## Verificación

44 ejecuciones iniciales de almacenamiento, solicitudes, cliente y servidor sync aprobadas; 19 ejecuciones del handler después de agregar seis casos de ejecución aprobadas. Los fallos de tipos de un fixture de fetch se corrigieron. TypeScript, ESLint, comprobación del artefacto y evidencia final quedan en evidence/account-erasure. El cierre registra76ejecuciones Vitest (53casos distintos), más comprobaciones del artefacto, paquete, página y SQL; presupuesto conservador99/100 incluidos los controles finales de entrega.

La migración extiende la tabla existente sin borrar filas ni cambiar las políticas de lectura propias. Se creó con Supabase CLI3.5.0 y se ajustó al nombre/version asignados por el servidor. La comprobación con un registro ficticio se revierte; no se invoca el RPC de revocación con cuentas reales. El asesor sigue avisando de protección de contraseñas filtradas desactivada; la documentación indica Pro o superior y las herramientas disponibles no permiten cambiar Auth. No se contrata plan.

No se repiten compilaciones JS ni pruebas físicas anteriores sin necesidad: los cambios nativos de presentación requerirán el siguiente binario firmado. No se crean productos ni planes de pago.
