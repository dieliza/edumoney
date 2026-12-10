# Política de eliminación, respaldos identificados y seguridad del propietario

Autorización del propietario: aplicar las recomendaciones del10 de diciembre, conservando lo existente y sin contratar un plan nuevo de Supabase.

## Plazos aprobados

La solicitud confirmada se atiende en un máximo de30días desde requested_at. La fecha límite se calcula en el servidor y se muestra al usuario y al propietario; la cola mantiene las solicitudes más antiguas primero y destaca vencidas. La ejecución del borrado continúa reservada al propietario con su confirmación; no se elimina una cuenta real como prueba ni se convierte la aprobación de esta política en borrado automático de usuarios pendientes.

La constancia mínima de un borrado completado se conserva12meses calendario desde erasure_completed_at. Un job privado de pg_cron ejecuta diariamente a12:17UTC la depuración de recibos vencidos. Nunca elimina solicitudes pending/reviewing/erasing ni movimientos financieros, documentos o cuentas activas. Retira también el registro de acceso deleted cuando ya no existe el usuario de Auth. El job no es una garantía de disponibilidad continua si el proveedor pausa el proyecto: se debe vigilar el servicio y atender la cola dentro del plazo publicado.

La función de depuración está en edumoney_internal, con search_path vacío y sin permisos para anon/authenticated. El job usa el rol existente postgres, no crea administradores. Una prueba con registros ficticios confirmó el borrado del recibo vencido, preservación de la solicitud pendiente, programación activa y prohibición de ejecución por clientes; todo se revirtió con ROLLBACK. La extensión pg_cron ya estaba disponible en el proveedor y se habilitó sin cambiar el plan.

## Copias

Los enlaces nuevos se identifican por cuenta mediante UUID/hash y prueba de posesión del código de acceso; no se envían la contraseña, la clave de descifrado, nombres ni importes al registro. La clave de espacio crea el registro de su enlace derivado antes de entregarse al cliente. El cliente identifica enlaces manuales nuevos antes de subir la copia; no confirma un envío si esa identificación falla. Los índices conservan fecha de registro y hash opaco, nunca contenido financiero. La asociación exige una sesión verificada: los enlaces usados en modo local/sin verificación siguen siendo independientes hasta identificarse con su código al volver a verificar la cuenta; no se adivina su propietario.

Configuración → Datos → Copias vinculadas a mi cuenta permite listar/paginar y eliminar una copia específica mediante confirmación. Los enlaces antiguos pueden identificarse explícitamente con su código privado. No se asigna una copia ya vinculada a otra cuenta. El control anterior de eliminar la copia actual reutiliza el mismo cierre del registro cuando existe, manteniendo compatibles los enlaces históricos sin identificar.

La eliminación de cuenta también recorre los respaldos identificados. Si hay más de100en una tanda, mantiene la operación pendiente para reintentar, sin afirmar un borrado completo. Se conserva el marcador vacío y la revocación para impedir que solicitudes antiguas reactiven contenido. Los marcadores criptográficos de revocación son registros de seguridad separados de la constancia de12meses, sin documentos o importes; no se eliminan de forma que vuelva a funcionar un enlace revocado.

Los archivos exportados a correo, iCloud, computadoras y otros destinos se borran allí. Los enlaces antiguos no identificados no se eliminan por aproximación. No se amplía la depuración a registros de otros proveedores o documentos que legalmente deban conservarse: su fundamento/plazo debe identificarse por separado.

## Contraseñas y segundo factor

Ya estaban vigentes contraseñas nuevas de12a128caracteres, pegado y gestores de contraseñas; no se duplican validadores ni se impone una regla nueva a contraseñas antiguas al iniciar sesión. Se refuerza la orientación de contraseña larga y única.

Configuración → Acceso y contraseñas ofrece al propietario alta TOTP, copia privada de la clave, validación del código y verificación para la sesión actual. Solo se crea un factor al pulsar Configurar; el alta exige el código del autenticador. La clave permanece en memoria de esa pantalla, no en la base financiera ni en respaldos de EduMoney. Supabase Auth administra el factor. El propietario debe completar personalmente el alta en su autenticador; nunca se pide esa clave o código en el chat.

Las funciones administrativas de cuentas y eliminación y el endpoint de borrado de almacenamiento comprueban aal2 cuando el perfil verificado tiene TOTP activado. No se confía en user_metadata ni en un JWT sin verificar. El cliente usa la instancia de Supabase ya existente para que la verificación actualice su sesión; no se crea otra sesión paralela ni se bloquea el acceso normal al dashboard por un control de administración.

## Límite del plan Supabase

El proyecto verificado es kvjrxcvxwoezajarvtgb, organización EduMoney, plan free. La documentación oficial reserva Leaked Password Protection a Pro o superior. El precio público consultado comienza enUS$25/mes y depende de recursos. No se cambió el plan, no se generaron cargos ni se fingió activar esa protección. Las herramientas conectadas tampoco exponen un cambio de configuración Auth. Esta capacidad queda pendiente del cambio/configuración correspondiente; los filtros locales no se presentan como equivalentes a HaveIBeenPwned.

Fuentes: https://supabase.com/docs/guides/cron/install.md ; https://supabase.com/docs/guides/auth/auth-mfa/totp.md ; https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection ; https://supabase.com/pricing . Se revisó el changelog actual antes de implementar.

## Validación

Evidencia en evidence/privacy-controls. No se usan datos financieros reales, no se envían correos o push de prueba y no se borran cuentas reales. Los nuevos paquetes JavaScript de iOS/Android verifican estos cambios de código; no son binarios firmados ni pruebas físicas. Se respeta el límite de100casos contando repeticiones y controles de entrega. La nueva publicación no modifica fórmulas financieras ni temas existentes.
