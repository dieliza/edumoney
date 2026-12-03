# Integration of GitHub requests 1–3

Integrated on top of ba1f91c (published Web v179) rather than replacing the current Web with the old web-edumoney base. Three merge commits preserve the request histories. Commercial recognized-receipt data, optional descriptions, current date controls, save feedback, IRA annual summary, dashboard, reader security, monthly tax research and current PDF/Excel exports are retained.

## Result

- #1: inclusive export period, transaction versus allocation-row count, scoped documents and no presentation of current reserves as historical. Web override also updated, retaining JSON, CSV, Excel and PDF.
- #2: guided annual questionnaire, summaries and 2025 draft Form 482/selected B/K/M and CT overlays. Original verified-template hashes are checked. Partial cases and unverified years remain pending. Nothing files with SURI. Existing IRA panel remains available.
- #3: on-demand business help that closes; sheet overlay retains form contents; three payroll counts use compact numeric fields. Current simplified business profile remains simplified.

## Evidence and limits

68 selected automated cases initially executed: 65 passed, three old fixture assertions failed. Text expectation and historical migration/backup fixtures were corrected without changing production backup logic. Seven focused rerun cases were consumed (including failed fixture iterations); each formerly failing scenario ultimately passed. TypeScript and targeted ESLint passed. Three controlled-render scenarios checked help open/close, sheet preservation and compact count values; an initial harness-only null-node failure was corrected. These are not browser tests.

Five packaged PDF scenarios ultimately passed (two initial scenarios followed by salary/business-credit/unverified-year scenarios). Two earlier runs exposed incomplete dependency maps for single-quoted dynamic imports/template requires; all were fixed and the reproducible compiler now validates both quote styles. The 2026 scenario does not use 2025 tax rules/templates. The packaged artifact integrity scenarios ran once on the initial candidate and again on the final candidate (three each). Total before production read-back: 92 executed scenarios, including failures and repeats, below the limit of 100. Skipped test cases were not run.

No authenticated browser, physical iPhone/iPad/Android or bank/payment test was performed. The connected environment is running but this chat does not expose its browser-control tool; no designated empty account was provided. Historical browser scripts retained from the requests use a superseded local-unlock flow and do not certify current account access.

Official references checked: https://hacienda.pr.gov/node/5770 and https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf . The original informational templates remain marked as drafts; no claim of complete tax coverage or official filing certification is made.

Hosting preserves all immutable old routes and byte-identical unrelated factories. Historical JavaScript storage was losslessly compressed to fit the additional templates; no financial/user records or databases were changed. Final build and exact module/import mapping: package.json. Publication record follows separately.
