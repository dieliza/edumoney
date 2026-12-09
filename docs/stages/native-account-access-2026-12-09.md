# Consulta nativa del acceso adquirido — 9 de diciembre de 2026

Se terminó la subida del bloque anterior de notificaciones al repositorio dieliza/edumoney (e6158fb85a0159ca3d0c6c3e47f028ed1fe0a413) y se verificó igualdad con el árbol local probado. La primera comprobación Git tuvo una respuesta transitoria 503; el reintento de lectura confirmó la misma versión sin modificar el contenido.

Con autorización de continuidad se implementa el siguiente paso: sustituir el texto provisional de la pantalla nativa de planes por una consulta real al endpoint de acceso de cuenta existente. Se reutiliza PlansPanel en la ubicación existente de Configuración/Ayuda, sin añadir otro sistema de planes o una sección duplicada.

## Comportamiento implementado

- El usuario pulsa Consultar acceso adquirido de mi cuenta. El cliente nativo obtiene la autorización de la sesión verificada y llama exclusivamente GET /api/commerce/access del servidor actual. No envía perfil financiero, imágenes, referencia de una tarjeta, cuerpo de checkout ni datos de la base local.
- La respuesta se comprueba antes de mostrar Gratis, Personal o Pro Negocio. Las compras reembolsadas no cuentan como activas; se rechazan planes contradictorios, compras duplicadas y respuestas malformadas. Los conteos y la hora de comprobación se muestran sin exponer identificadores de sesión de pago.
- Un identificador y una revisión de sesión protegen la operación. Una respuesta de una sesión cerrada o de una cuenta anterior no se aplica, aunque el mismo usuario vuelva a entrar. Las consultas simultáneas de la misma sesión se agrupan. Una negativa 401/403 actual solicita acceso de nuevo; un fallo de red no inventa un acceso gratuito o pagado.
- No se conserva un permiso de pago en AsyncStorage ni en un indicador local. La pantalla descarta la comprobación anterior al volver a consultar. No se usan datos de retorno de Stripe como prueba de compra.
- No se añaden bloqueos a funciones financieras ni se modifican balances, facturas, transferencias o planes/precios del servidor. El catálogo Web de pago único no se presenta como precio de App Store o Google Play.

## Alcance de compras y restauración

Esto consulta acceso ya confirmado por el backend existente. **No es integración de compras o restauración de Apple/Google**, no ejecuta checkout Stripe, no verifica un recibo de tienda y no habilita un producto nativo de pago. Para completar ese trabajo faltan productos y cuentas de tienda, SDK/flujo nativo y verificación de sus transacciones en el servidor con las credenciales oficiales. Deben mantenerse los estados de reembolso y revocación y probarse en sandbox antes de ofrecer compras. No se inventaron identificadores de productos ni se generaron cobros.

La consulta puede seguir funcionando para compras existentes aunque las ventas nuevas o los datos legales estén pendientes; ese comportamiento ya pertenece al servidor y se comprobó con sus implementaciones reales usando cuentas y servicios ficticios de prueba.

## Verificación y entrega

34 casos ejecutados y aprobados. Dos casos quedaron fuera de un recorrido filtrado y no se contabilizan como aprobados. Incluye parser, transporte nativo, backend de comercio existente con almacenamiento ficticio, aislamiento entre usuarios, reembolsos, cambios de sesión, concurrencia, venta pausada y regresiones del acceso/lector nativos. No se realizaron consultas con una cuenta real ni llamadas reales a Stripe/Supabase de usuarios.

TypeScript y ESLint dirigidos aprobaron, al igual que la verificación de preparación beta. Se generaron paquetes JavaScript de producción para iOS y Android; no son IPA, APK o AAB firmados. La entrega se conserva con registros y hashes en evidence/native-account-access/.

La Web publicada permanece en la versión 245. Este trabajo requiere una nueva compilación nativa para instalarse. Siguen pendientes firma/cuentas verificadas, pruebas en dispositivos físicos, push APNs/FCM, compras/restauración de tiendas, privacidad/soporte y eliminación de cuenta según sus requisitos. No se publicaron claves ni datos financieros reales.
