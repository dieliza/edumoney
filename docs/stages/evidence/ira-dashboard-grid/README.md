# IRA en la cuadrícula del dashboard futurista

Cambio visual solicitado: IRA se muestra como sexto fondo (icono, nombre y balance), al lado de Mis metas en la cuadrícula móvil existente. Se conserva open('ira'). Eliminados del dashboard futurista el bloque inferior independiente de IRA, la ayuda/descripción de ese bloque, el aviso de balance estimado y la fecha de fondos. El dashboard original y los cálculos no se modifican.

Solo se modifica el módulo visual 50004; 1,483 fábricas de módulos ajenas al cambio conservadas. Para respetar el límite existente de tamaño, el empaquetado reutiliza una revisión estática previa como base, con reconstrucción sin pérdida y detección de ciclos. Se conservan los bytes de los recursos antiguos y los alias del service worker, push y actualización segura.

Validación: TypeScript y ESLint aprobados; comprobación de los dos recorridos del componente (IRA en sexto lugar con su acceso y caso comercial con errores preservados); reconstrucción de recursos antiguos y encadenados, rechazo de ciclos; Worker real empaquetado entrega bytes coincidentes con el manifiesto; verify:web:artifact aprueba montaje, actualización, limpieza, manejo de errores y lector protegido. No se ejecutó navegador autenticado ni dispositivo físico en esta sesión.

Base: Web v174. Fuente Site: 8748cb07ea90ee9fa8d83e0ad9a75647fff786e2.

La primera publicación fue rechazada por tamaño; se compactaron únicamente los espacios del JSON educativo, comprobando igualdad de datos antes/después. No cambió el contenido ni el comportamiento de Aprende.
