/** Research candidate only. Deliberately not imported by the live 2025 calculation path. */
export const PR_2026_CANDIDATE = {
  id: 'PR-INDIVIDUAL-2026-core.1', jurisdiction: 'PR', year: 2026,
  status: 'pending-owner-approval', researchedAt: '2026-12-03',
  code: {
    url: 'https://hacienda.pr.gov/sites/default/files/codigo_de_rentas_internas_2011_segun_enmendado_28.08.2026.pdf',
    sha256: '2551d6c4e94648cac7a1e53e21c1ac20c949dbf362a23b4855049c1560fe686f',
    printedRevision: '2026-05-28', // Read the document itself; the URL is not its revision date.
  },
  regular: {
    section: '1021.01(a)(3)', pages: [34,35],
    brackets: [
      {overCents:0,throughCents:900_000,baseCents:0,rateBps:0},
      {overCents:900_000,throughCents:2_500_000,baseCents:0,rateBps:700},
      {overCents:2_500_000,throughCents:4_150_000,baseCents:112_000,rateBps:1400},
      {overCents:4_150_000,throughCents:6_150_000,baseCents:343_000,rateBps:2500},
      {overCents:6_150_000,throughCents:null,baseCents:843_000,rateBps:3300},
    ],
    gradual: {section:'1021.01(b)(4),(5)(E)',thresholdCents:50_000_000,rateBps:500,baseCapCents:889_500,exemptionRateBps:3300},
    reduction: {section:'1021.01(c)',grossThresholdCents:10_000_000,lowBps:9200,highBps:9500},
  },
  alternative: {
    section:'1021.02(a)(1)(D)',pages:[37,38,41],basis:'separately-verified-alternative-net-income',flatRate:true,
    bands:[{throughCents:2_500_000,rateBps:0},{throughCents:5_000_000,rateBps:100},{throughCents:7_500_000,rateBps:300},{throughCents:15_000_000,rateBps:500},{throughCents:25_000_000,rateBps:1000},{throughCents:null,rateBps:2400}],
    salaryPensionExceptionSection:'1021.02(a)(2)(F)',
  },
  optionalServices: {
    section:'1021.06',pages:[45,46],flatRate:true,minimumServiceShareBps:8000,
    bands:[{throughCents:10_000_000,rateBps:600},{throughCents:20_000_000,rateBps:1000},{throughCents:30_000_000,rateBps:1300},{throughCents:40_000_000,rateBps:1500},{throughCents:50_000_000,rateBps:1700},{throughCents:null,rateBps:2000}],
  },
  exemptions: {section:'1033.18',pages:[195,196],individualCents:350_000,jointCents:700_000,dependentCents:250_000,sharedDependentCents:125_000,veteranCents:150_000},
  medical: {section:'1033.15(a)(4)',thresholdBps:600},
  ira: {
    section:'1033.15(a)(7)(H)',pages:[179,180],baseLimitCents:750_000,
    joint:'two-reviewed-spouses-individual-caps-and-combined-eligible-earned-income',
    jointEmployerPlanCoordination:'not-in-ordinary-joint-route',
    federalReference:'219(b)(5)(A),(C)',federalCatchUpApplied:false,
    federalSource:'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500',
    eligibility:'eligible-earned-income-and-PR-qualified-account-must-be-verified',
  },
  unresolved: ['post-May-2026-amendment-sweep','2026-482-and-annex-instructions','2026-work-credit-inflation-bands','official-rounding','full-annex-coverage','independent-end-to-end-validation','owner-approval'],
  filingReady: false,
} as const;
