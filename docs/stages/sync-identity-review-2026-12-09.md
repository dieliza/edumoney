# Sincronización: revisión del 9 de diciembre de 2026

El aviso «Hay copias distintas» protege datos: existen dos instantáneas que no coinciden y no se reemplaza ninguna sin revisión. No basta con contar transacciones; facturas, proveedores, documentos y otros módulos también forman parte del respaldo. No se abrió ninguna copia privada ni se seleccionó una versión por el usuario.

## Correcciones

- La identidad del respaldo compara tablas, columnas y filas sin depender de su orden interno. Conserva todos los valores, duplicados, identificadores y contenido; no mezcla registros ni descarta diferencias reales. Los hashes anteriores siguen reconociéndose para migrar sin invalidar enlaces existentes.
- El estado de una sincronización manual depende del resultado, en vez de reconocer únicamente tres frases. Una confirmación de «actualizados» ya no se transforma incorrectamente en «pendiente».
- La revisión informa qué tablas difieren y sus cantidades; dos cantidades iguales pueden tener contenido diferente.
- Se comprueba que el enlace siga siendo el revisado antes de enviar o recibir. La recuperación explícita de otra copia continúa disponible y requiere REEMPLAZAR; no cambia el enlace durante su revisión. Se conserva la preferencia de desactivar sincronización automática.

No se activaron automatismos nuevos ni se cambió la preferencia existente. La frase «Ninguno que sea automático» quedó pendiente de aclaración: se preservó la configuración actual y se mantuvo manual la decisión ante diferencias reales. El aviso puede seguir apareciendo cuando los registros efectivamente difieran; ocultarlo o elegir una copia en silencio no resolvería el conflicto.

## Validación

Pruebas dirigidas de identidad, dos dispositivos con almacenamiento y respaldo cifrado reales de prueba, carreras de cambio de enlace, recuperación y preservación de conflictos. Se verifica también el cliente integrado en el artefacto publicado y la coherencia de recursos PWA. TypeScript y ESLint dirigidos son obligatorios. No se usaron datos financieros reales ni una cuenta autenticada del propietario; no se certifica todavía el recorrido en dispositivos físicos.

La revisión de tiendas se documenta en mobile-beta-readiness-2026-12-09.md. No se enviaron binarios ni se realizaron compilaciones de pago.
