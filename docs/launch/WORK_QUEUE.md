# Cierre de pendientes conocidos para lanzamiento

Autorización vigente: avanzar entre tareas sin pedir otra orden. Web App actual: dieliza/edumoney, rama feat/pr-2026-tax-completion y Site appgprj_6af65a2177c48191b95b917e1ca2a2f0. Este trabajo no publica una aplicación nativa distinta.

| Tarea | Trabajo ejecutado / evidencia | Estado o bloqueo concreto |
|---|---|---|
| Esperas de red de cuentas | Plazo que incluye cuerpo, cancelación y error recuperable. v190; launch-network-stability. | Entregado; no se afirma que cubra toda causa posible de pantalla blanca ni la red interna del SDK. |
| Peso PWA y recuperación de navegación | v192: precarga 119 → 87 recursos, 42.0 → 18.2 MB sin comprimir; pestañas anteriores, caché privada, activación manual y módulos financieros preservados. | Entregado y comprobado en artefacto/HTTP; no se atribuyen tiempos reales de Safari sin medirlos. |
| CSV y conciliación | Importación local, revisión explícita, idempotencia, separación de transferencias, vínculos atómicos y corrección de vínculos desactualizados. Casos seleccionados aprobados en v190. | Implementado y probado de forma aislada; falta recorrido autenticado real. |
| PDF y Excel | PDF multipágina, OOXML numérico y texto literal sin ejecutar fórmulas; totales separan transferencias/préstamos. Casos seleccionados aprobados en v190. | Implementado; apertura en dispositivos/Excel reales pendiente de acceso. |
| Balance, efectivo, respaldo y sincronización | Casos ficticios de idempotencia, conservación del total, recuperación y protección de borradores aprobados en v190. | No sustituye pruebas físicas de dos dispositivos reales. |
| Compras y restauración | Se separa pausar ventas de verificar compras previas; webhooks firmados siguen procesando pago/reembolso; regreso verifica servidor y propietario, nunca concede por una URL. | Entregado como v191, con simulaciones, artefacto y comprobación pública; evidencia en commerce-continuity. Sin cobros ni llamadas reales a Stripe. |
| Ventas reales | Pago único autorizado: Personal 24.99 USD / Pro Negocio 39.99 USD. No se crea suscripción. | Nombre legal, correo comercial, textos legales aprobados, criterio de impuestos y entorno Stripe de prueba/configuración final no están disponibles; no se inventan. Ventas apagadas. |
| Derechos comerciales finales | El servidor conserva compra verificada e idempotente; no se quitan funciones actuales. | La matriz contractual exacta Gratis/Personal/Pro y cómo respetar derechos de usuarios existentes no está definida. No se imponen límites retroactivos ni cuotas inventadas. |
| Seguridad de Supabase | Último get_issues: seguridad, rendimiento y salud completos; único aviso de contraseñas filtradas. | Activación Auth bloqueada por falta de herramienta de configuración/navegador; no se altera configuración interna con SQL ni se contrata plan. |
| Sistema contributivo PR | Entrevista/PDF y alcance ordinario integrados; excepciones históricas con orientación profesional. | No ampliar COVID. Fuentes/instrucciones finales 482/CT 2026, precisión y cotejo de expedientes oficiales siguen sin verificarse; no se cambia 2025 por 2026 ni se declara radicación/certificación. |
| Pruebas de usuarios/dispositivos | Matriz y suite Web por cuenta preparadas, ver web-release-validation/review.md. | No existe cuenta vacía expresamente designada ni controlador de navegador admitido; no se usan finanzas reales, no se instalan navegadores alternos ni se fingen dispositivos físicos. |
| Recibos con proveedor real | Lector protegido y flujo preservados, comprobaciones del artefacto aprobadas. | Cámara y llamada pagada en dispositivo real no se ejecutan para suplir la falta de acceso; las pruebas simuladas no se presentan como OCR real certificado. |

Los bloqueos no requieren repetir la autorización de trabajo. Falta un dato, acceso, definición comercial o evidencia concreta: no equivale a una aprobación nueva pendiente. No se anuncia que el producto entero esté certificado porque un paquete o una suite aislada apruebe.

Orden para retomar sin otra instrucción cuando cambien los accesos: resolver protección Auth; ejecutar cuenta de prueba/dispositivos y pasarela de prueba; conectar datos legales/configuración comercial disponible; cerrar cotejo oficial contributivo. Un bloqueo de esa lista no impide otra tarea independiente identificada.

Cierre de esta continuación: se publicaron v191 y v192 consecutivamente, sin otra orden entre etapas. Los bloqueos de datos legales/configuración de Stripe, definición comercial contractual, ajuste Auth, paquete oficial contributivo y cuenta/dispositivos de prueba quedan explícitos. No se confunden con haber solicitado otra aprobación. El producto completo no se declara certificado por estas entregas.
