# Dos controles de cuenta con estadísticas independientes

Cambio aprobado por el propietario: sustituir Personal/Comercial/Transacciones por dos botones dobles en una sola fila; retirar el acceso estadístico superior del dashboard. El nombre selecciona la cuenta mediante la función existente. El icono abre /charts con account=personal o account=commercial y el mismo mes. Son botones hermanos, no anidados, y tocar estadísticas no dispara también el selector.

Los controles reutilizan ThemeProvider: verde con texto blanco, borde turquesa, selección visible en un solo botón y un icono vectorial que cambia su tinta según el tema resuelto. Dos grupos de igual ancho, sin salto de fila. La selección se anuncia con aria-pressed. El tema Automático sigue resolviéndose mediante el proveedor existente; no hay preferencias nuevas ni imágenes de botones con texto incrustado.

Se conserva FundsSummary y la referencia a su proyección. No cambian fórmulas, filtros financieros, datos, transferencias ni historiales. Se usa la vista de estadísticas existente. La barra superior conserva búsqueda, notificaciones, temas y menú; el atajo estadístico sigue disponible en páginas distintas del dashboard. Ambos diseños del dashboard reutilizan los controles.

## Validación

- 13 casos nuevos aprobados al finalizar: rutas y selección independientes, temas y anchos de 320/768/1280, selección al cambiar el tema, cabecera y contraste mínimo 4.5:1. El renderizado de prueba no equivale a una prueba física de esos dispositivos.
- 8 regresiones de separación personal/comercial aprobadas, incluidos importes, compras a crédito, repartos, eliminados/desfasados y cambio de mes. Se adaptaron los dobles de prueba de componentes nativos y las expectativas antiguas de los botones retirados.
- Dos comprobaciones actualizadas de controles/cabecera aprobadas.
- TypeScript y ESLint de archivos afectados, aprobados.
- Se corrigió una expresión de detección de botones anidados que daba falsos positivos en seis casos. Dos intentos de la suite antigua no iniciaron casos por dependencias nativas sin dobles; se añadieron los dobles requeridos y los ocho casos pasaron.
- La comprobación del componente empaquetado detectó una colisión de nombres de la minificación con los parámetros de Metro. Se aisló el código compilado en su propio ámbito y se añadió comprobación sintáctica de las fábricas antes de escribir el paquete. Los controles, la cabecera y la proyección empaquetados pasaron después de la corrección.
- verify:web:artifact aprobó montaje, recepción de cambios, limpieza y manejo de errores del dashboard, lector protegido, recursos precargados y alias del service worker. No se lanzó la suite completa ni CI masivo; se mantuvo el máximo de 100 ejecuciones conservadoras incluidas repeticiones.
- El Worker real empaquetado entregó los bytes exactos del manifiesto nuevo y del recurso histórico cuya compresión se optimizó sin pérdida (7,520 bytes ahorrados). Las fórmulas originales y otros 1,481 módulos permanecen intactos.

No se ejecutó sesión autenticada de navegador ni iPhone/iPad/Android físico en este bloque. No se modificó la disponibilidad de ventas ni la configuración contributiva.

Base Web v177. Versión v178 publicada correctamente; despliegue appgdep_6b0e16b0d6e0819188c2659e048c7aa2 confirmado, entorno revisión 4 conservado. Fuente Site: f9c4f2659ce317302e4ee211f415df538b6c6dd5. Se conserva el mismo Site, URL, audiencia y bindings. La compresión de entrega reutiliza una revisión estática previa, sin alterar el contenido reconstruido ni borrar recursos históricos.
