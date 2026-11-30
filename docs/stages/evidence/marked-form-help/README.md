# Retirar ayudas marcadas — 30 noviembre 2026

Retirados «¿Qué significa?» de los formularios de metas e ingresos/gastos mostrados, mediante un ámbito de visibilidad educativo. Se conservan campos, etiquetas, validaciones, decimales, depósitos, guardado y edición. El encabezado de Mi dinero deja de mostrar esa ayuda. Las ayudas de otras secciones permanecen disponibles, incluida la de Mis metas fuera del formulario.

Web base v176; fuente del Site f2d2f08fcde39ebfad5e89a392556ca1c74b7ae3. Solo cambian los módulos de ayuda (20014) y los adaptadores visuales de los formularios (810, 831); las implementaciones originales de metas/transacciones se conservan completas. Otras 1,481 fábricas no se modifican.

Comprobaciones: TypeScript y ESLint aprobados; cinco verificaciones sobre los componentes empaquetados confirman el ámbito sin ayuda, ayuda fuera del ámbito, encabezado oculto, secciones no marcadas conservadas y cuerpos originales de los formularios intactos. Se corrigió una sintaxis del script temporal de comprobación antes de ejecutarlo correctamente. verify:web:artifact aprueba montaje/refresco/limpieza del dashboard, errores controlados, lector protegido y PWA; el Worker empaquetado sirve los archivos exactos del manifiesto.

Para conservar el margen de publicación se retiraron comentarios prescindibles del servidor, preservando marcadores y licencias. La normalización JavaScript sin compresión ni cambios de nombres es idéntica antes/después. No hay cambios de comportamiento del servidor ni de cálculos. No se ejecutó un navegador autenticado ni dispositivo físico en esta sesión.
