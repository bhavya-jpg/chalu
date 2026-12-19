# Chalu build log

19 Dec 2026 IST. Read CHALU_IMPLEMENTATION.md fully. No existing application or AGENTS.md. Initialized local Git. Node 24.1, npm 11.3, AWS CLI and Docker CLI present. SAM absent from PATH.

- [ ] Shared rules and tap journey
- [ ] HTTP, audio and AWS handlers
- [ ] Motion, responsive layout and visual review
- [ ] SAM, clean install, browser and contract checks
- [ ] Delivery notes and evidence

Next action — install workspace dependencies and test rules. No deployment or publication authorized.

## First local pass
- Shared engine and six groups wired through the Node server. Local dev running on localhost:5173 and 127.0.0.1:8787. npm run typecheck, test (28), build passed. Chromium installed.
- npm peer resolver crashed. Project .npmrc uses legacy-peer-deps with explicit peers. Updated affected tool versions. npm audit clean.
- AWS STS rejected default profile (InvalidClientTokenId). Docker reachable, SAM installed under .venv. No live speech. Do not enable until credentials and sample confirmed.
- Playwright first pass 7/9. Reviewed desktop and mobile landing, mobile question and correction. Fixed conflicting page selectors, reduced-motion fade, underline and undo assertion. Recheck journeys, smoke API, validate SAM and finish handoff.
