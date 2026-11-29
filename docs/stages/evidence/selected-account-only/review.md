# Highlight only the selected account

Removed the neutral appearance overrides from inactive Personal/Commercial buttons. Background, border, ink and shadow overrides now require aria-selected=true. The existing account state selects exactly one tab; switching restores the previous button to its original theme automatically. Only the selected tab receives the previously requested translucent white highlight and shadow. A shared transition retains smooth border/shadow changes, with reduced motion respected. No new colors, controls or financial behavior.

CSS parsed and inspected for active-only appearance selectors, exactly-one-selection state, existing light/dark/automatic colors and reduced-motion rules. All prior JS route hashes, static payloads and server code outside static metadata are unchanged. Existing handlers, financial formulas, transfers and records are untouched; no migration. TypeScript and ESLint passed. No browser/device visual QA tool is available; no new unit suite for this reversible CSS-only change. Canonical SW and historical aliases/precache remain coherent with a unique cache name.

Published version 170 successfully. Three production responses (HTML, canonical SW and active-only CSS) match the verified artifacts. Public audience and environment revision 4 preserved.
