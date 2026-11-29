# Neutral account selection

Personal and Commercial now share neutral glass surfaces. The selected button uses a translucent white highlight, brighter border and neutral inset/drop shadows. The unselected button is quiet. Light/automatic resolves to the existing dark ink on a white surface; dark mode retains existing light ink. No violet or new account accent color is introduced, text is never blurred, and reduced-motion preferences remain supported. Transactions and all financial actions are untouched.

The earlier glow selector had specificity (0,4,0), overriding the later account shadow selector (0,3,1). The new scoped selected selector has specificity (0,5,2) and explicit important presentation properties, so both old account colors and glow rules are overridden. Delivered as a versioned same-origin CSS resource after existing theme CSS; actual selected aria state and handlers are reused.

Validation: CSS parsed, known cascade priorities compared, light/dark and selected/unselected scopes inspected, TypeScript and ESLint passed. All 19,740 prior non-service-worker JavaScript routes retain their original hashes and payloads. Existing content shards and server behavior are unchanged, apart from guarded import of supplemental static CSS/HTML/SW bytes. Canonical SW, all historical aliases and precache resources are coherent; cache name is unique. No financial formulas, account selection logic, user records or migrations changed.

No browser-control tool is available, so device visual QA is not claimed. Only static checks and publication HTTP checks are used; no new unit tests for this reversible visual change and no broad suite runs. This is a new visual work block, below the existing 100-case cap.

Published version 169 successfully. HTML, canonical SW and neutral CSS responses match the verified artifacts. Environment revision 4 and public audience preserved.
