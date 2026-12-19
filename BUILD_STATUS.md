# Chalu · build status

19 December 2026 IST. Read CHALU_IMPLEMENTATION.md in full. The original brief was the only supplied file. Initialized local Git. No remote publication, account changes, stack deployment or submission. The latest user decision makes Sarvam the primary voice provider. AWS speech remains an explicit configuration option.

## Completed and checked

- [x] Hindi-first six-group journey, conditional referrals, voice consent and review, tap fallback, editable Haq Card, per-document changes, undo, reset, official links and dated winter panel.
- [x] Deterministic TypeScript shared rules, strict APIs, Hindi parser, approved spoken copy, in-memory state, offline evaluation and cancellation guards.
- [x] Original construction worker illustration, local fonts and licences, Motion transitions, reduced motion and responsive screenshots reviewed. No licensed Delhi photo was available.
- [x] AudioWorklet, five-second limit, PCM conversion, provider-specific transcription and synthesis, explicit phone voice option. Sarvam Saaras v4 and Bulbul v4 Flash with simran_hi_conversation are the defaults. AWS Transcribe and Polly remain selectable. Automated speech tests used mocks and a synthetic input signal.
- [x] SAM HTTP API template, separate packaged Node 22 handlers, protected voice routes, CORS, rate and concurrency limits, three-day logs, example events, Amplify configuration and teardown notes.
- [x] Node 24.1.0, npm 11.3.0. Ran npm install, npm ci, npm audit (zero known findings), npx playwright install chromium, npm run dev, npm run typecheck, npm run test (42 passing), npm run build, npm run test:e2e (14 passing), npm run smoke:api on Node and SAM.
- [x] Installed SAM CLI 1.175.0 in ignored .venv. Ran sam validate --lint, sam build, sam local invoke EvaluateFunction --event events/evaluate.json and sam local start-api --port 3001. Docker executed the actual packaged Lambda. Final HTTP examples 3f325df1 and 0b4efe8e both returned CHECK_RENEWAL. Port 3000 was occupied.
- [x] Local English-captioned review recording under captures/chalu-review.mp4 (2:43.6, silent, pre-Sarvam, touch and SAM). Inspected screenshots, ffprobe and video frames. See docs/DEMO.md, docs/DEMO.srt, docs/TEST_RESULTS.md, docs/SUBMISSION.md, docs/DEPLOY.md, README.md and CREDITS.md.

## Evidence and recovery

The npm optional peer resolver crashed. Project .npmrc selects legacy peer resolution and direct peers. Patched the test tooling after the initial audit. Fixed Vitest path resolution, conflicting page selectors, the undo assertion, reduced-motion rendering, Hindi underline placement and SAM header capitalization. The final test record includes timings and fault coverage. Screenshots, recordings, dependencies and private environment settings stay outside Git.

## Remaining verification

- [ ] No Sarvam key was present. npm run preview:voice correctly stopped without calling the service. The ignored local .env has blank SARVAM_API_KEY and VOICE_ENABLED=false. Configure the key privately before testing. Once authorized for billable calls, the next command is npm run preview:voice. Listen to the three samples and set SARVAM_SPEAKER. Run npm run smoke:voice -- /private/path/answer.pcm with a consenting teammate. Enable voice and restart only after successful checks. No live Sarvam or acoustic quality claims yet.
- [ ] AWS STS returned InvalidClientTokenId. A renewed authorized profile is needed for live AWS operations. AWS SAM local is the verified Lambda path. Real provider calls, a physical HTTPS phone, muted speaker, independent usability trials and field accuracy remain unverified.
- [ ] Recheck official orders and submission cutoff, record the real voice version, verify team status, and review any publication or spending with the team. No automatic publication or submission.

To resume locally use npm run dev and open http://localhost:5173. The API is at http://127.0.0.1:8787/api. If already running, npm run smoke:api verifies the active instance. See README.md for the SAM proxy and clean-install path.
