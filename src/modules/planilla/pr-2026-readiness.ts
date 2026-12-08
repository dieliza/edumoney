import {PR_2026_CANDIDATE} from './pr-2026-candidate';
export const PR_2026_READINESS = {
  asOf:'2026-12-08',taxYear:2026,usualFilingYear:2027,
  form482:{status:'not-verified-in-public-repository',url:'https://hacienda.pr.gov/planillas-formularios-y-anejos/repositorio?field_documentos_contribuyente_value=individuos&field_documentos_n_mero_value=&field_documentos_tema_value=All&field_documentos_tipo_contrib_value=contribucion-sobre-ingresos&field_documentos_tipo_value=planilla'},
  workCredit:{status:'2026-inflation-parameters-not-verified'},
  code:{status:'researched-candidate',...PR_2026_CANDIDATE.code},
  informationReturns:{status:'references-already-present',source:'https://hacienda.pr.gov/publicaciones/boletin-informativo-de-rentas-internas-num-26-06-bi-ri-26-06'},
  certification:{status:'invitation-verified-not-EduMoney-certification',source:'https://hacienda.pr.gov/sites/default/files/convocatoria_desarrolladores_efile_planilla_2026_13.07.2026_rev_ddd_rev_jrq_limpio.pdf'},
  ownerApproval:'authorized-for-verified-review-integration',productionCalculation:true,productionScope:'salary-estimate-and-source-backed-reviewed-ordinary-cases',filingReady:false,
} as const;
/** Ordered dependencies are explicit: later work cannot silently mark an earlier requirement complete. */
export const PR_2026_WORK = [
  {id:'sources',dependsOn:[],status:'partial',remaining:'Verificar enmiendas posteriores a la revisión impresa del Código y publicaciones finales de 2026.'},
  {id:'core-rules',dependsOn:['sources'],status:'candidate',remaining:'Tabla, ajuste gradual, CBA, exenciones y deducciones integrados en casos revisados; subsisten casos especiales y validación oficial final.'},
  {id:'annexes',dependsOn:['core-rules'],status:'partial',remaining:'Los casos ordinarios revisados de deducciones, pensiones, negocios, pérdidas e IRA están integrados. Restan alcances especiales, ganancias de capital tributables y la validación de mapeos/instrucciones finales2026, incluidosCT y los anejos aplicables.'},
  {id:'rounding',dependsOn:['annexes'],status:'pending',remaining:'Comprobar la precisión y el orden de redondeo contra especificaciones o resultados oficiales de 2026.'},
  {id:'forms',dependsOn:['annexes','rounding'],status:'external-evidence-pending',remaining:'Verificar edición, hash, renglones y coordenadas del 482 y anejos de 2026; no renombrar plantillas de 2025.'},
  {id:'end-to-end',dependsOn:['forms'],status:'pending',remaining:'Validar expedientes ficticios completos, persistencia, descargas y recorridos en navegador.'},
  {id:'owner-release',dependsOn:['end-to-end'],status:'authorized-in-scope',remaining:'La autorización de implementación y entrega ya existe. No amplía la cobertura de reglas sin verificar ni sustituye la certificación oficial.'},
] as const;
export function pr2026PreparationMessage(){return 'Año contributivo 2026, ciclo habitual de 2027: estimación salarial y revisión de ingresos, deducciones y casos ordinarios con comprobantes vigentes. Incluye conciliación de salarios, pagos anuales, aportaciones y distribucionesIRA documentadas, base exenta, retenciones ordinarias y penalidad temprana ya remitida. Integra primera residencia y su disposición durante2026 cuando la ganancia de la propiedad no sea tributable, además de negocios, pensiones y distribución entre cónyuges. Señala datos y casos especiales pendientes. No radica ni reemplaza los formularios y redondeos oficiales de 2026 aún sin verificar.';}
