# Account synchronization call repair — 12 December 2026

The user reported configureAccountSync is undefined after entering credentials. The public form startup fixed in250 did not cover the account enrollment call.

AccountService32010 destructured synchronization exports from872 while the circular module graph was still initializing. Changing the bridge to look up872 at call time preserves the existing synchronization implementation, ownership protections, vault data and enrollment order. Both configureAccountSync and synchronize are forwarded; no failure is hidden or ignored. The historical live-sync packer now generates the deferred bridge too.

Verification: execute the actual packaged account factory against an initially empty synchronization dependency, populate it after initialization, and invoke both bindings. The previous destructured bridge fails this scenario. Public browser smoke tests do not certify actual account authentication. No real credentials or records used. Source typecheck, lint, packaged artifact checks and browser startup are required before delivery.
