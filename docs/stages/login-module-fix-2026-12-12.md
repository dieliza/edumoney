# Pantalla en blanco de acceso —12 de diciembre de2026

Se reproduce en la Web249 publicada con un contexto limpio de Chromium: cuerpo vacío y Error: Requiring unknown module70302. No hubo fallos HTTP de los recursos. Supabase informa ACTIVE_HEALTHY. No se probaron contraseñas de usuarios reales.

La publicación anterior recompiló sync70301, que importa accountPairing70302, sin incluir ese módulo en el manifiesto. El require fallaba durante el arranque público. Las comprobaciones anteriores de fábricas aisladas y HTTP no detectaban este fallo del arranque real; se corrige esa omisión de validación.

Se añade únicamente la fábrica de accountPairing al artefacto y al manifiesto permanente de privacidad. Conserva la derivación Web ya existente y sus claves, el enlace de cuenta, roles, reglas de seguridad, módulos financieros y servidores. No hay migraciones ni cambios de contraseña. La caché de código obtiene una versión distinta y los alias de SW permanecen coherentes; no se borran IndexedDB, claves ni registros.

El empaquetado verifica que las dependencias numéricas declaradas existan en el paquete o se incluyan en la misma entrega. verify:web:artifact también valida los mapas declarados del paquete completo. Se agrega scripts/check-web-startup.cjs para ejecutar el arranque y formularios públicos reales en Chromium sin autenticar, enviar correos ni escribir registros de usuarios. La vista móvil de Chromium no se presenta como Safari/iPhone físico.

Pruebas dirigidas de dependencia ausente, inclusión conjunta, activos no numéricos y derivación nativa/Web; guardas del artefacto; TypeScript y ESLint. Dos recorridos públicos en navegador sobre el Worker corregido muestran acceso, recuperación, registro y HMAC real sin errores. Se prepara además un perfil persistente de prueba con SW249 y sentinelas ficticios de localStorage e IndexedDB para comprobar actualización sin borrado. El flag TLS usado solo en este fixture responde al proxy del entorno; no modifica la seguridad del producto.

Ver evidence/login-module-fix y el recibo final de publicación para las comprobaciones de producción. No se usan datos de cuentas existentes ni se certifica todavía un acceso autenticado real sin una cuenta vacía designada.
