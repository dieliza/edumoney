# Continuidad de compras y regreso de Stripe

Se continúa automáticamente después de v190. Se corrigen dos huecos del recorrido existente, sin botones nuevos ni rediseño:

- La página verifica la referencia de retorno en el servidor y consulta el acceso resultante. No concede derechos por query string; conserva el error para compra ajena/no pagada y solo limpia la referencia después de una respuesta comprobada. Al salir no navega ni actualiza estado. El catálogo tiene plazo/cancelación y los botones evitan operaciones simultáneas.
- Pausar nuevas ventas o cambiar datos legales no bloquea verificar compras existentes si las credenciales de servidor y precios siguen configurados. Webhooks firmados continúan con la pausa, conservan idempotencia y procesan reembolsos. Se verifica la cuenta Stripe autorizada también en el webhook. No se habilitan ventas, no se crean precios/cargos reales ni se restringen funciones existentes.

No se migra la versión de API ni el SDK de la integración existente como efecto secundario de esta corrección. Se admite una clave restringida (rk_) configurada por servidor, sin crearla ni distribuirla. Cada operación real seguirá requiriendo permisos de Stripe y validación de su entorno antes de habilitar cobros.

Guías consultadas: stripe-best-practices/references/payments.md y security.md mediante la skill de Stripe. Fulfillment sigue en webhook; el retorno ejecuta la misma verificación del servidor para mostrar estado, no lo sustituye. Referencia oficial: https://docs.stripe.com/checkout/fulfillment y https://docs.stripe.com/webhooks .

32 ejecuciones Vitest iniciales/repetidas: 30 aprobadas y 2 defectos de prueba corregidos (import del fixture y concatenación de nodos de texto en el simulador de componentes). TypeScript y lint final aprobados; se eliminó actualización síncrona de estado en el efecto mediante estado inicial derivado de la URL. No tests generales ni CI. Los casos del artefacto se ejecutan tras el empaquetado. Sin navegador autenticado ni pruebas físicas ni llamadas reales a Stripe.

Bloqueos externos y definiciones comerciales no resueltas están identificados en docs/launch/WORK_QUEUE.md. No se pide otra autorización por etapa ni se presenta la tienda como habilitada por completar estas correcciones.

Publicación comprobada: v191, Site ec68bbd y aplicación b3a2723. Entrega HTTP: 36 recursos coinciden; catálogo de pago único mantiene ventas desactivadas y disponibilidad de restauración informada por servidor. Restauración anónima rechazada. 35 ejecuciones Vitest totales (33 aprobadas, dos fallos iniciales de fixtures corregidos); contador conservador 44/100 con comprobaciones adicionales. Sin modificación de datos financieros reales.
