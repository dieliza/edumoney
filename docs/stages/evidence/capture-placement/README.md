# Capture action placement

Moved the existing action ReactNode below primary balances and before fund items in the futuristic dashboard. Original dashboard order, account selectors, callbacks and financial calculations are retained.

Validation: TypeScript and targeted ESLint passed; 21 existing account/balance tests passed; 7 temporary packaged rendering and identity scenarios passed (light/dark, personal/business, original design and single-instance placement); 3 artifact integrity checks passed. Two initial temporary harness attempts failed on incomplete mocks, then were corrected. All 1,480 unrelated module factories preserved. No authenticated browser or physical-device test was available; SSR checks do not certify device appearance.

Site source: e17348c (full SHA recorded by publication). Build capture-placement-62a815e2cee5. Publication pending at this commit.
