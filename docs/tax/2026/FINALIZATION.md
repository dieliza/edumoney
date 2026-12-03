# Cierre integrado — Puerto Rico 2026

3 de diciembre de 2026. Se reúnen varias etapas sin convertir candidatos en reglas aprobadas.

## Implementado y entregado

Las etapas previas conectaron ingresos, gastos, informativas, retenciones, inventario, depreciación ordinaria, pérdidas delimitadas, pensiones periódicas, créditos extranjeros regular/CBA, crédito CBA previo, deducciones ordinarias, IRA y aportaciones educativas coordinadas por beneficiario. Sus informes documentan cobertura y exclusiones.

Este cierre añade principal estudiantil elegible (25%/50%, máximo $5,000 por persona, máximo diez años) y pérdidas ordinarias por siniestros. Principal e intereses deben conciliar contra el mismo pago, con documentos versionados y sin reutilización como gasto comercial, crédito o deducción genérica. Los enseres requieren designación oficial, ayuda aprobada y valuación revisada; límite ordinario agregado $5,000 y arrastre máximo de dos años. La residencia principal se trata separadamente. No se estiman pérdidas con fotos ni se crean movimientos.

La Web recibe únicamente el expediente documental 2026 en los detalles existentes y los dos PDF existentes (resumen anual y retenciones). No se añaden botones ni pantallas. La publicación modifica cuatro módulos: pantalla, snapshot anual, resumen PDF y checklist textual. El motor candidato y las deducciones numéricas nuevas permanecen en código fuente, fuera de cálculos reales. No se modifican aprobaciones, bases de datos ni reglas del servidor. El empaquetador verifica 1,503 módulos ajenos y archivos de servidor no relacionados sin cambios funcionales.

## Pruebas del bloque

- 10 casos de deducciones especiales aprobados.
- 50 casos seleccionados de núcleo, preparación y deducciones aprobados.
- Lote PDF/regresión: 23 ejecuciones, 19 aprobadas y cuatro fallos del ayudante de prueba bloqueado al leer PDF por stdin. Se corrigió el ayudante para usar un archivo ficticio temporal, timeout y borrado posterior.
- Repetición dirigida de seis casos PDF: todos aprobados. Total Vitest: 89 ejecuciones, 85 aprobadas y cuatro fallos iniciales corregidos.
- Tres casos del artefacto aprobados: dashboard/montaje/limpieza, lectura fallida, lector protegido y recursos PWA.
- Preservación de módulos y coherencia de actualización aprobadas. Incluyendo inspecciones y comprobación HTTP se reservan conservadoramente 99 escenarios, inferior a 100. Sin suite general ni CI.
- TypeScript/lint dirigido y lint general se registran en la evidencia. La deuda previa del lint general no equivale a aprobación global.
- Sin prueba autenticada de navegador ni dispositivos físicos: faltan cuenta ficticia designada y herramienta de navegador. Artefacto y HTTP no sustituyen esa validación.

## Pendientes reales

1. Verificar/mapear paquete final oficial 482, anejos e instrucciones 2026, CT 2026 y precisión/redondeo oficial. No se sustituye con 2025. No se afirma que Hacienda no tenga documentos: no se verificó aquí un paquete final utilizable.
2. Completar casos fuera del alcance documentado: modalidades de cónyuges/separada/CO, tasas e ingresos especiales, créditos especiales/reembolsables, recobros/distribuciones extraordinarias, depreciación y pérdidas adicionales, y alivios por desastre específicos. No todo depende del formulario 482; hay programación y validación pendientes.
3. Comparación independiente con ejemplos oficiales/SURI y revisión contributiva competente. La aprobación del propietario no sustituye pruebas de exactitud.
4. Aprobación exclusiva del propietario antes de activar reglas nuevas y recorridos autenticados con cuenta ficticia, Safari e iPhone/iPad/Android reales.

La revisión mensual y la activación por jurisdicción permanecen intactas. No se anuncia preparación completa ni radicación oficial. No se modifican balances, login, lector, transferencias ni datos de usuarios.

## Publicación

Versión Web 182 publicada con éxito. Los 36 recursos del manifiesto público coinciden por SHA-256 con el paquete verificado, incluidos HTML, service worker y módulos activos. Una consulta urllib recibió 403; curl completó la verificación. Se corrigió una suposición del verificador HTTP sobre registro inline: el HTML usa registro externo, verificado por el control del artefacto. Este cierre usa 99 escenarios conservadores contando repeticiones; no se ejecutan más pruebas en el bloque.

## Avance posterior: IRA conjunta y comprobantes compartidos

La ruta candidata conjunta ordinaria y conciliación de comprobantes entre deducciones se completaron después de v182. Ver `IRA_JOINT_PROGRESS.md` para la cobertura y 100 escenarios conservadores del nuevo bloque. Se mantiene pendiente coordinación con planes patronales/federales y modalidades separada/CO. No se activaron reglas numéricas en producción ni se cambió v182.

## Avance posterior: coordinación patronal/IRA (solo Puerto Rico)

Se completó la ruta candidata PR-only/dual cualificada, agregación de planes por persona, catch-up separado y límite IRA propio sin descontar nuevamente nómina. Véase `EMPLOYER_IRA_PROGRESS.md` para pruebas y pendientes delimitados. No incluye preparación federal ni se activó el cálculo en producción; Web v182 permanece intacta.

## Avance posterior: modalidades CO/separada ordinarias

Se añadió la distribución documentada y cálculo candidato para salarios/intereses ordinarios, reparto de deducciones y exenciones, y recálculo IRA propia en separada. Ver `MARRIED_PROGRESS.md`: no están completos todos los casos de ambas modalidades; vivienda en separada y otros casos especiales siguen pendientes. Sin activar reglas ni cambiar v182.

## Avance posterior: hipotecas ordinarias en separada

Se implementaron asignación de residencias, cesión escrita versionada y recálculo de límites/edad/AGI propios para el reclamante separado. Se conserva CO y se bloquean duplicados/certificados combinados sin revisión. Ver `SEPARATE_MORTGAGE_PROGRESS.md`: siguen pendientes puntos, no deudores y demás casos allí delimitados. Sin activación de reglas ni cambios a v182.

## Avance posterior: puntos/no deudores

Se añadieron puntos pagados y prorrateo financiado en casos mensuales documentados; revisión de evidencia de no deudor y declaración jurada, con identidad en separada/CO y controles de reutilización. `MORTGAGE_EXTRAS_PROGRESS.md` delimita pendientes de calendarios/eventos especiales y demás preparación contributiva. No se activaron reglas ni cambió v182.

## Avance posterior: refinanciación/cancelación ordinarias

Se completó interés ordinario documentado y relación de préstamos/cierre en CO/separada, sin principal ni cargos como deducción. La asignación de puntos por período parcial es solo evidencia; puntos afectados por refinanciación/cancelación siguen pendientes de método PR verificado. Ver `MORTGAGE_EVENTS_PROGRESS.md`. Sin activación ni cambios a v182.

## Avance posterior: negocios ordinarios por cónyuge

Se completó atribución candidata de negocios individuales K/M con movimientos y ajustes propios en CO/separada; no mezcla inventarios, activos ni pérdidas entre cónyuges. Ver `MARRIED_BUSINESS_PROGRESS.md`: alcance y 98 ejecuciones. Continúan pendientes otras actividades/modalidades, remuneración IRA del trabajo propio, pagos/créditos y validación oficial/activación. Los pendientes de puntos hipotecarios siguen siendo requisitos de cierre. Sin publicar ni cambiar v182.

## Comprobación posterior: hallazgo de pérdidas entre cónyuges

Atribución y aritmética ordinarias contrastadas con fuentes y referencias manuales (86 casos aprobados). La regla 1033.01(b)(1) impide dar por completa la coordinación matrimonial de pérdidas solo con cálculos por persona. Esos casos quedan pendientes sin resultado combinado utilizable. `MARRIED_VALIDATION.md` delimita cobertura validada y trabajo restante; no se ha activado ni publicado.

## Activación limitada autorizada

Se habilita únicamente la estimación salarial individual ordinaria de 2026 en el cierre existente, con comprobantes confirmados y PDF conceptual sin renglones 2025. Los demás candidatos siguen pendientes. **La coordinación de pérdidas entre cónyuges aún no está implementada ni activada**; esta entrega no cierra ese pendiente ni equivale a planilla completa. Ver `SALARY_ACTIVATION.md`.
