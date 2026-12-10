# Reinicio explícito desde Configuración → Datos

Base Web: versión246. El botón anterior web ejecutaba location.reload() en la misma ruta; el nativo solo reemplazaba la navegación. Se reemplaza por un único control visible que muestra estado de reinicio, evita pulsaciones duplicadas e informa fallos o esperas prolongadas.

Web abre un documento nuevo en la raíz del mismo origen, o recarga si ya está allí. Nativo invoca reloadAppAsync del SDK Expo instalado y comprueba que exista su implementación. El reinicio conserva almacenamiento, bases cifradas, claves, preferencias y registros guardados. El texto recuerda guardar cambios pendientes; el reinicio no es un borrado ni restablecimiento de datos.

El empaquetado modifica únicamente las fábricas de Settings y restart.web y agrega RestartAppControl. Conserva el resto de acciones, incluida privacidad, así como módulos financieros, servidor y rutas existentes. La interfaz utiliza los componentes y temas existentes.

Validación: seis pruebas dirigidas de acción Web/nativa y conservación de almacenamiento, ESLint y TypeScript; comprobación sintética de la conexión del botón en el artefacto con protección de doble pulsación; comprobación obligatoria del dashboard, lector protegido y recursos PWA después del empaquetado. Compilaciones JS de iOS y Android, sin firma ni envío a tiendas. No equivale a una prueba en dispositivos físicos ni a un recorrido autenticado. No se usaron cuentas ni registros reales.

Presupuesto: máximo100 casos. Se contabilizan también repeticiones y comprobaciones del artefacto; véase execution.json para el resultado definitivo. No se ejecuta suite completa ni CI general.
