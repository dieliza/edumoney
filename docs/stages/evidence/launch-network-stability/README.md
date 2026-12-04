# Preparación de lanzamiento · 4 diciembre 2026

Autorización: continuar sin pedir otra orden entre etapas. Prioridad actual: funciones habituales, seguridad, estabilidad e integridad financiera. No ampliar COVID ni otros casos históricos para retrasar el lanzamiento.

## Corrección implementada

Las solicitudes propias de acceso a la clave de cuenta, administración y comprobación/restauración de compras esperaban sin límite en el cliente, incluso si las cabeceras llegaban pero el cuerpo se detenía. Se agrega un plazo de 15 segundos para la solicitud y la lectura completa; se aborta y aparece un error recuperable. No se reintentan POST automáticamente. Se conserva la autenticación y la validación de propietario/formato de clave. No se cambia el SDK de autenticación, cifrado, balances, sincronización, permisos ni servidor. No se afirma que toda posible causa de pantalla blanca esté resuelta.

## Validación

64 ejecuciones Vitest aprobadas, incluidas repeticiones: 44 bancarias, informes, comercio simulado, recuperación y efectivo; 8 de plazos/enlace inicial; 7 de plazos después de ampliar integración; 5 de sincronización y borradores. Se corrigió un tipo del mock antes de cerrar TypeScript. Un fallo de metadatos del empaquetador se corrigió antes de modificar el Site. La primera comprobación del artefacto se ejecutó sobre la base sin cambios y se contabiliza, pero no certifica la corrección. El paquete final debe verificarse por separado. No suite general ni CI masivo, máximo 100 escenarios con repeticiones.

## Límites de lanzamiento, sin pedir nueva autorización

- Ventas: nombre legal/correo de soporte, textos legales aprobados, configuración fiscal de cobro y Stripe de prueba siguen siendo requisitos. El propietario aplazó esos datos; no se inventan ni se habilitan cobros reales para suplirlos. Los precios autorizados son pago único $24.99 y $39.99.
- Recorridos físicos/autenticados: no hay cuenta vacía designada ni herramienta de navegador admitida; se preserva la matriz existente. No se emplean cuentas reales ni se declara prueba física con emulación.
- Contributivo: nueva consulta oficial no identificó el paquete final 482 de 2026. La página localizada sigue siendo 2025: https://hacienda.pr.gov/node/5770 . La página https://hacienda.pr.gov/individuos/contribucion-sobre-ingresos menciona convocatoria de certificación de programas para 2026; no acredita a EduMoney ni equivale a tener instrucciones finales. BI RI 26-06 sobre informativas no sustituye la 482. No se presume inexistencia absoluta del paquete por no localizarlo.
- Hasta resolver precisión, fuentes y certificación, la revisión/PDF continúa siendo preparación orientativa, no radicación SURI ni software certificado. No se cambia el año de formularios 2025 para presentarlos como 2026.

Se completa y publica la corrección de red con evidencia propia, sin bloquearla por estos requisitos externos. No se solicitan contraseñas ni se transmiten datos financieros a las consultas oficiales.

## Entrega final

v190 publicada con fuente de aplicación 729872d y Site 82139e8. Paquete final: tres comprobaciones obligatorias y dos de plazo/recuperación. Entrega HTTP: 36 recursos con hash coincidente. Cuatro verificaciones públicas: clave de espacio, derechos y reglas rechazan falta de sesión; catálogo mantiene pago único y ventas desactivadas. Dos errores del controlador (asumir JSON en rechazo de texto y no enviar Origin) se corrigieron sin cambios del producto. Total conservador del bloque: 88/100, incluyendo todos los intentos.

Supabase actual: checks de seguridad, rendimiento y salud completos; único aviso devuelto, protección de contraseñas filtradas desactivada. No equivale a una auditoría exhaustiva de cada política. No hay herramienta de configuración Auth disponible ni navegador para activarla; no se alteró vía SQL privado ni se contrató un plan. Fuente/remediación: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection . Consulta read-only guardada en supabase-issues.json, sin datos financieros.
