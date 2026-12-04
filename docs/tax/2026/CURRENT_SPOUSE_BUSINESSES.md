# Pérdidas corrientes de cónyuges con actividades secundarias

Continuación autorizada, 4 de diciembre de 2026. No planilla federal, cambios de balances, datos reales, nuevas tablas ni otra pantalla.

## Resultado

Se amplía el coordinador de CO más allá de dos negocios únicos. Las pérdidas secundarias quedan vinculadas a su actividad, sin compensar salarios, pensiones ni otras actividades. Las pérdidas principales conservan dueño, año de origen y remanente; no se reemplaza ni se borra el remanente secundario cuando se coordina el principal.

Se admiten:

- Principales rentables con pérdida secundaria: no se deduce esa pérdida contra los principales.
- Compensación entre principales con secundarios negativos o cero, conservando ambos tipos de remanente.
- Un origen principal negativo y un único destino secundario positivo, sin otro principal positivo que compita por una compensación parcial.
- Un único origen principal que elimina totalmente todos los beneficios disponibles: no hay elección de destino que cambie las columnas.
- Varios orígenes negativos si no existe beneficio contra el cual aplicarlos: cada remanente conserva su origen, sin atribuir una utilización ficticia.

Ejemplo integrado: principal de A pierde $1,000; principal de B termina en cero; secundario de A gana $2,000. Ingreso de negocios de A: $1,000; de B: cero. Los salarios se conservan íntegros.

Se mantienen pendientes los destinos/orígenes donde una compensación parcial requiera escoger qué columna o remanente se beneficia. No se infiere un orden por la posición en una lista ni se supone que el agrupamiento de los principales resuelve toda elección de absorción. Las pérdidas anteriores de CO permanecen fuera de esta ampliación; las reglas ya comprobadas de separada se conservan.

## Fuentes

Código publicado por Hacienda, revisión impresa 28 de mayo de 2026: https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf , 1033.01(b)(1), p.143, y 1033.02(a)(1)–(2), p.144. El principal puede compensar ingreso neto de otras actividades; los dos principales se consideran uno en conjunta; el exceso secundario corresponde a esa misma actividad en años siguientes.

Contraste histórico, sin tratarlo como formularios o instrucciones finales de 2026: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf , Encasillado 1/tratamiento de pérdidas, CO y anejos de negocio. Las reglas especiales de 483.5/deducciones especiales no se trasladan a la ruta ordinaria. No se presume que toda posible ordenación esté verificada por estas referencias.

## Pruebas y protección

68 ejecuciones iniciales aprobadas de nuevo coordinador, cónyuges, principal, negocios/pensiones e IRA; se estrechó después la cobertura para no inferir orden entre principales/secundarios que compiten. 14 ejecuciones dirigidas posteriores aprobadas y 2 de componentes aprobadas: **84 Vitest**, contando repeticiones. Se reservan conservadoramente 2 contrastes documentales, empaquetado/preservación (2, incluida la regeneración para mostrar el motivo preciso del pendiente), artefacto obligatorio (3), motor/PDF empaquetado (5) y entrega HTTP (1): máximo previsto **97 de 100** si se ejecutan una vez. No repetir suites ni lanzar CI general.

TypeScript y lint dirigidos requeridos por separado. Se corrigió también una clave de fila vacía para evitar compartir la identidad React entre dos titulares todavía sin seleccionar; no se modifica la apariencia. No hay verificación de navegador autenticado ni dispositivos físicos.
