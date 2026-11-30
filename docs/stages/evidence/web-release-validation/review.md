# Web release validation — 2026-11-30

Scope: production Web v173, not native apps. No production changes, deployment, user-account creation, real emails, financial writes or provider calls. No test account was available. Browser control is unavailable in the current environment. No browser was installed, preview launched, or simulated physical-device success claimed.

Executed: 59 core cases, 15 selected financial cases, 2 repeated cases after correcting historical test fixtures = 76 unit executions, 74 distinct cases. All final scenarios pass. Complete packaged dashboard effect checks mount, committed incoming data, cleanup and handled failures; PWA asset aliases and receipt authorization gate also pass (3 checks). TypeScript and targeted ESLint pass. Work-block budget reserved below 100; no broad suite or CI execution launched.

Two test defects corrected: education backup test expected schema 20 instead of current 23, then constructed a fake schema-17 payload still containing newer goal columns. Fixture now represents actual old columns, retaining both current restoration and old-format compatibility assertions. Ledger linked-record guard expected masculino 'vinculado' although current message correctly uses 'vinculada'; the test accepts either while still requiring rejection and preserved linked records. No runtime financial/store code changed.

Added reusable artifact validator, current account-based Playwright suite/config and manual GitHub workflow. The suite checks real current login, registration/recovery form navigation without sending email, and an explicitly designated empty test account's six main routes. It never uses the retired demo entry or bypasses authentication. Each navigation asserts the destination URL rather than only a persistent navigation label. Chromium/WebKit desktop and Android/iPhone/iPad emulation configurations are provided. These browser tests were NOT executed here. Authenticated scenarios skip clearly when designated test-account secrets/confirmation are absent. Traces/video/screenshots are disabled; do not publish credential-bearing logs.

Still pending: actual account signup/email confirmation/password recovery, camera/photo recognition, notification delivery, persistent installation/offline recovery, complete UI balances/transfers and simultaneous two-device flows on physical iPhone/iPad/Android and real Windows/Mac/Edge/Safari. Existing isolated tests cover data operations, account-key recovery, ledger balances, bills/cards, funds/IRA, educational restoration and encrypted two-device synchronization. They do not constitute end-to-end production certification.

Manual matrix before closure:
- Test account: controlled email, no personal records; never paste password into chat or use a real financial account.
- iPhone/Safari and installed PWA; iPad/Safari and installed PWA; Android/Chrome/PWA; Windows Chrome/Edge; Mac Safari/Chrome.
- Signup -> email confirmation -> login -> six sections -> logout -> login.
- Password recovery from controlled mailbox -> old password rejected -> new password opens existing fictitious records.
- Fictitious income 1000 -> expense 100 -> savings transfer 200: available 700, savings 200, total 900; transfer is neither additional income nor expense. Edit expense to 150: available 650, total 850; delete expense: available 800, total 1000. Validate both dashboards and restore the test record when appropriate.
- Open same account on two devices: A adds fictitious record; B receives in foreground; editing a draft defers receipt; simultaneous divergent changes require explicit review without silent replacement.
- Network interruption -> resume; service-worker update while drafting -> no forced draft loss; local lock -> online sign-in before cloud photo reading when no online session exists.
- Photo exercise needs explicit authorization for a provider call; no paid reading occurred in this task.

No new production version is needed for test-only changes. Point three remains partially complete until the browser/device/account matrix is executed with evidence.
