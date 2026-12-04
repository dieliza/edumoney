# Puerto Rico2026 — recuperación del costo de pensión ordinaria

Ruta implementada: una sola pensión vitalicia ordinaria por participante, sin supervivientes, distribución total, traspasos, IRA ni un orden especial de distribución del plan. No se confunden aportaciones después de contribuciones con rendimientos o aportaciones deducidas de nómina. Requiere documento vigente y línea identificable, costo original después de contribuciones, remanente al comenzar2026, meses cubiertos y revisión del historial y la regla aplicable. No se reutiliza la misma línea de evidencia entre participantes.

SeaG el total de pagos, E la exención ordinaria revisada, C el costo original y R el costo pendiente al inicio. A=max(0,G−E), F=3%×C×meses/12. Importe tributable=min(A,max(A−R,F)). Recobro=A−tributable. Remanente=R−recobro. Las fracciones de centavo requieren validación de redondeo; no se redondean silenciosamente. Cero pendiente implica tributar A. No se resta un ajuste manual adicional.

La revisión se integra en la entrevista existente del participante, sin una pantalla nueva. El cálculo individual y la atribución por cónyuge usan la pensión tributable resultante; las retenciones permanecen intactas. La revisión y el PDF muestran recobro y remanente. No cambia el ingreso ni dinero disponible del libro financiero.

Fuentes oficiales consultadas4 diciembre2026:

- Código vigente consultado, revisión impresa28 mayo2026, §§1031.01(b)(11)(A)(ii),1031.02(a)(13),1081.01(b)(1): https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf . La fecha del URL no determina la revisión legal.
- Compilación reglamentaria julio2026, artículo1081.01(b)-1(c), páginas310–311: https://hacienda.pr.gov/sites/default/files/publicaciones/2026/07/compilacion_del_reglamento_del_codigo_de_rentas_internas_de_puerto_rico_de_2011_segun_enmendado_-_rev._13_jul_26.pdf . El orden especial del documento del plan exige una ruta propia y queda excluido.
- Instrucciones **2025**, AnejoH, páginas70–71: https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . Contraste del orden de coordinación y prorrateo; no se presentan como instrucciones finales2026. El dato de meses debe estar revisado y no se infiere de las fechas de depósitos.
- Crédito por trabajo: https://hacienda.pr.gov/node/4999 y Boletín26-01 citado por AnejoCT2025. Las fuentes localizadas identifican2025 y radicación2026. No se aplican sus parámetros como año contributivo2026. La búsqueda no demuestra que ningún documento posterior pueda existir.

Límites: no se amplía la exención ordinaria a múltiples pensiones sin resolver su identificación y coordinación específica. El recobro nuevo requiere una sola pensión documentada. No se habilitan sumas globales, sobrevivientes, orden especial, pensiones militares ni planilla federal. La radicación certificada y el traslado a documentos oficiales finales2026 siguen sin verificarse. No hay pruebas autenticadas en dispositivos físicos en este bloque.

Validación inicial:44 pruebas aprobadas (30 pensión/recobro/editor y14 coordinación con cónyuge/negocio), sin fallos ni repeticiones. Presupuesto conservador de8 comprobaciones de fuentes:52/100 antes del paquete. TypeScript y ESLint dirigidos verificados por separado. Las pruebas cubren meses, límites de base, fracciones, documentos vigentes, evidencia repetida, movimientos obsoletos, historial, retenciones, salarios protegidos, AGI, salida del cálculo y ausencia de escritura financiera.

Huellas SHA256 comprobadas: Código2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f; Reglamento85799d09116f35f98862bc93cba71d5ea96e94fc6b32a3f352bef2ed07e5749e; instrucciones2025 9afb0f5165dba2dc993571dd06db140745058d3849eb7bd0b4c70636b996ef69.

Artefacto final:1 empaquetado,3 comprobaciones obligatorias del dashboard/lector/PWA y3 escenarios del motor/revisión/PDF empaquetado aprobados. Presupuesto conservador antes de entrega:60/100, incluyendo una comprobación adicional de las huellas oficiales. No se lanzó la suite general ni CI. Pendiente registrar la publicación y comprobación HTTP efectiva.

Entrega confirmada: versión194, despliegue satisfactorio, https://edumoney-web.diegoluissantospabon.chatgpt.site . Los36 recursos HTTP coinciden con el paquete; HTML y service worker revalidables. Presupuesto final61/100 conservador, sin repeticiones ni fallos. Evidencia en deployment.json, http.json y package.json. El código de la App está en c4cc432841150dba7dcf77cf0719685b6a1b0639 y la fuente publicada del Site en46f871fb6e4e49df032dc40496b667f6a4b8ece9. No hubo modificaciones de datos financieros, configuración ni cuentas de usuarios.
