# Verification record · 19 December 2026 IST

Local macOS arm64, Node 24.1.0, npm 11.3.0, Chromium via Playwright, Docker 29.6.2, SAM CLI 1.175.0, Lambda nodejs22.x arm64. Fixtures are fictional. No workers were involved. Timings below describe individual local runs only.

| Check | Observed |
| --- | --- |
| npm install, npm ci, npm audit | Succeeded after working around npm's optional peer resolver crash. Final audit reported zero known vulnerabilities. |
| npm run typecheck, npm run build | Passed. Vite produced web/dist. esbuild produced three bundled handlers including AWS dependencies. Vite stripped two unrecognized Zod comment annotations. |
| npm run test | 42 passed across engine, parser, contracts, PCM and accessible UI. |
| npx playwright install chromium, npm run test:e2e | 14 passed, one worker. Tests cover the full check, undo, changing membership, fresh start, blocked audio, transport faults, version mismatch, offline and zoom. |
| npm run smoke:api | Node local health, fictional example and edit, incomplete request, invalid request, disabled speech passed. Example 0e0bba76 returned CHECK_RENEWAL in 5 ms wall time. |
| sam validate --lint, sam build | Passed. SAM copied the prebundled folders. |
| sam local invoke EvaluateFunction --event events/evaluate.json | HTTP 200, CHECK_RENEWAL with RENEW, DOCS and HELP. Example 40bd0b51 logged 12 ms in the handler and SAM reported 72.44 ms invocation duration. |
| SAM HTTP on 3001 | Example 3f325df1 returned CHECK_RENEWAL in 574 ms and correction 0b4efe8e in 532 ms. Missing input returned an incomplete response. Invalid input returned 400. Speech disabled returned 503. |
| AWS identity | The sole configured profile returned InvalidClientTokenId. No successful cloud identity, Polly, Transcribe or deployment test. |
| Sarvam | No SARVAM_API_KEY was available. The preview script stopped before any billable call. No live audio quality claim. |

## Acceptance coverage

- A01–A10. Fixed-date tests exercise age and work boundaries, uncertainty, early exits, registration, late and recent reminders, union guidance, immutable proof changes and stale membership removal. The browser run checks the before/after row, contractor action, exact undo, source drawer and reset.
- A11–A12. Strict runtime checks reject extra fields, unsupported values, conflicting answers, malformed, odd-length and excessive PCM. Hindi and Devanagari examples cover negation, ambiguity, counts and issue-year clarification. A parser test does not measure recognition accuracy.
- A13–A14. Browser tests deny microphone permission and fail speech requests deliberately. One synthetic Web Audio tone passed through real AudioWorklet capture, manual stop, resampling, encoding and a mocked candidate. The next recording auto-stopped after five seconds and encountered mocked HTTP 503. Reset while evaluation was pending produced no stale result. Physical speaker mute, live transcription accuracy and real-device playback remain untested.
- A15–A17. Tests check inclusive IST date boundaries, source integrity, server authorization, allowed templates and redacted failures. An invalid speech request never reached the mocked paid client. No public API was provisioned.
- A18. Browser widths 320, 360, 390, 768 and 1440 passed horizontal overflow checks. Keyboard completion at 200% CSS zoom and keyboard offline early exit passed. These are emulated layouts. Screenshots in captures/ include home, question, result at all widths and correction. Reviewed phone and desktop images, including home-360, home-1440, question-320, question-1440, result-390 and correction.

## Failures found and addressed

The first test run lacked Vitest's shared path alias. The first browser pass was 7/9. It exposed a collision between wrapper and page classes and a mismatch between visible text and hidden disclosure contents in the undo assertion. Screenshots caught the heading underline touching vowel signs and an initial fade despite reduced motion. Subsequent runs passed. A header check added later rejected title-case Content-Type in SAM although Node passed. Normalizing header names and a new regression test fixed this. Port 3000 belonged to another service and was left alone.

No consenting team clips or usability participants were supplied. No measured field success rate, phone trial, or claims about live AWS speech are reported. Before release, test on HTTPS with a real phone, verify each Board link including the scanned PDFs, and check the current orders. No private recordings should be committed.


## Sarvam and recording follow-up

Mocked fetch tests validate Saaras v4 multipart WAV metadata and sample fidelity, supported Hindi candidates, Bulbul v4 Flash's Simran request, rate limiting, bad responses, missing secrets, consent mismatches and zero cross-provider retry. Playwright checks the provider disclosure before the mic, the first automatic question, and reset while speech is pending. The 360 px layout was rechecked after the provider switch. No Sarvam key was present and no output quality or latency was measured. All 14 browser checks and both local API smoke runs passed with the Sarvam default and paid speech off.

The local review MP4 in captures/chalu-review.mp4 is H.264, 1280 × 900, 163.6 seconds by ffprobe. A 12-frame contact sheet was inspected. It contains English captions and no audio stream. The real SAM local response IDs in that earlier recording are 47ae9e03 and 7f0b2d6c, both HTTP 200 CHECK_RENEWAL. The recording predates the switch to Sarvam. Use a new recording for any speech claims.
