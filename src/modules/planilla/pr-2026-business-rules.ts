import {PR_2026_CANDIDATE} from './pr-2026-candidate';

/** Research candidates only. Source revisions do not establish a complete amendment sweep. */
export const PR_2026_BUSINESS_RULES={
 id:'PR-INDIVIDUAL-2026-business.3',year:2026,status:'pending-owner-approval',
 code:PR_2026_CANDIDATE.code,
 inventory:{
  sections:['1031.01(a)(2)','1040.02'],
  regulationArticles:['1031.01(a)(2)-2','1031.01(a)(2)-3','1031.01(a)(2)-11'],
  url:'https://hacienda.pr.gov/sites/default/files/publicaciones/2026/07/compilacion_del_reglamento_del_codigo_de_rentas_internas_de_puerto_rico_de_2011_segun_enmendado_-_rev._13_jul_26.pdf',
  sha256:'85799d09116f35f98862bc93cba71d5ea96e94fc6b32a3f352bef2ed07e5749e',
  printedRevision:'2026-07-13',regulationsThrough:'2024-02-01',referenceCompilationOnly:true,
  wholesaleRetailOnly:true,ivuIncluded:false,
 },
 depreciation:{
  sections:['1033.07','1033.08','1040.12'],
  recoveryYears:{computer:3,tools:5,furniture:7,manufacturing10:10,manufacturing15:15,manufacturing20:20},
  smallBusinessElectionYears:2,smallBusinessTurnoverCapCents:300_000_000,
  computerImmediateGrossExclusiveCapCents:300_000_000,
  automobileAnnualCapCents:600_000,automobileLifetimeCapCents:3_000_000,
  realProperty:{residentialYears:30,otherYears:35,firstYearConvention:'mid-month'},
  automobileReviewedScheduleOnly:true,
  halfYear:true,
 },
 losses:{sections:['1033.01(b)(1)','1033.02(a),(c)','1033.14(b)(1)(C),(D)'],principalCarryYears:10,principalCapBps:9000},
 covid2020:{section:'Ley 57-2020, Art.5(c)(1)',url:'https://hacienda.pr.gov/node/4942',determination:'DA 21-09, III-D',verifiedOn:'2026-12-04',principalResidualOnly:true,requiresNoPre2020Remaining:true,requiresHistoricalCarrybackReconciliation:true},
 foreignCredit:{section:'1051.01(b)(1),(2)',separateCountryAndOverallLimits:true},
 unresolved:['post-May-amendment-sweep','official-2026-mapping-and-rounding','complete-special-cases','owner-approval'],
 productionEnabled:false,filingReady:false,
} as const;
