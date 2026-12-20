# Chalu · build status

**Live on AWS as of 20 December 2026.** [Open Chalu](https://main.d1manq7sst6xy7.amplifyapp.com) · [Production evidence](docs/TEST_RESULTS.md) · [Submission checklist](docs/SUBMISSION.md)

## Initial implementation

19 December 2026 IST. Read CHALU_IMPLEMENTATION.md in full. The original brief was the only supplied file. Initialized local Git. No remote publication, account changes, stack deployment or submission. The latest user decision makes Sarvam the primary voice provider. AWS speech remains an explicit configuration option.

## Completed and checked

- [x] Hindi-first six-group journey, conditional referrals, voice consent and review, tap fallback, editable Haq Card, per-document changes, undo, reset, official links and dated winter panel.
- [x] Deterministic TypeScript shared rules, strict APIs, Hindi parser, approved spoken copy, in-memory state, offline evaluation and cancellation guards.
- [x] Original construction worker illustration, local fonts and licences, Motion transitions, reduced motion and responsive screenshots reviewed. No licensed Delhi photo was available.
- [x] AudioWorklet, five-second limit, PCM conversion, provider-specific transcription and synthesis, explicit phone voice option. Sarvam Saaras v4 and Bulbul v4 Flash with simran_hi_conversation are the defaults. AWS Transcribe and Polly remain selectable. Automated speech tests used mocks and a synthetic input signal.
- [x] SAM HTTP API template, separate packaged Node 22 handlers, protected voice routes, CORS, rate limits and shared concurrency, three-day logs, example events, Amplify configuration and teardown notes.
- [x] Node 24.1.0, npm 11.3.0. Ran npm install, npm ci, npm audit (zero known findings), npx playwright install chromium, npm run dev, npm run typecheck, npm run test (42 passing), npm run build, npm run test:e2e (14 passing), npm run smoke:api on Node and SAM.
- [x] Installed SAM CLI 1.175.0 in ignored .venv. Ran sam validate --lint, sam build, sam local invoke EvaluateFunction --event events/evaluate.json and sam local start-api --port 3001. Docker executed the actual packaged Lambda. Final HTTP examples 3f325df1 and 0b4efe8e both returned CHECK_RENEWAL. Port 3000 was occupied.
- [x] Local English-captioned review recording under captures/chalu-review.mp4 (2:43.6, silent, pre-Sarvam, touch and SAM). Inspected screenshots, ffprobe and video frames. See docs/DEMO.md, docs/DEMO.srt, docs/TEST_RESULTS.md, docs/SUBMISSION.md, docs/DEPLOY.md, README.md and CREDITS.md.

## Evidence and recovery

The npm optional peer resolver crashed. Project .npmrc selects legacy peer resolution and direct peers. Patched the test tooling after the initial audit. Fixed Vitest path resolution, conflicting page selectors, the undo assertion, reduced-motion rendering, Hindi underline placement and SAM header capitalization. The final test record includes timings and fault coverage. Screenshots, recordings, dependencies and private environment settings stay outside Git.

## 20 December 2026 IST · IAM Identity Center

- [x] Configured a separate local AWS profile named `chalu` in `ap-south-1`. The default profile is unchanged. The ignored root .env selects this profile for the Node process on startup. AWS CLI and SAM commands need `--profile chalu` or `export AWS_PROFILE=chalu`.
- [x] Verified the account and the assigned role using AWS STS. The Node SDK resolved temporary credentials. Renew with `aws sso login --profile chalu` when expired. The previous InvalidClientTokenId referred to the default profile.
- [x] After SSO renewal on 20 December, both `lambda:GetAccountSettings` and `cloudformation:ValidateTemplate` passed in Mumbai. STS and the Node SDK also passed. No stack was created.
## Final integration · 20 December, 16:32 IST
- [x] Generated the three real Sarvam Bulbul v4 Flash MP3s locally using identical 123-character Hindi text. Simran selected by the user. Simran 1,572 ms and 11.664 s audio, Aparna 1,013 ms and 8.808 s audio, Aditya 1,087 ms and 10.176 s audio. 369 characters total. No sample audio added to Git. Further testing was held until free credits were confirmed.
- [x] Rechecked Mumbai Lambda concurrency, 10 total and 10 unreserved. No existing Git remote. Preparing a public-ready repo locally and deploying via Amplify manual hosting. No GitHub publication.
- [x] Removed reserved concurrency from the SAM template for the 10-execution account. Kept per-route throttles. Cloud writes failed before Lambda creation. No Lambda reservation error was observed. AWS denied Amplify create, API Gateway create, IAM role creation, S3 bucket creation and CloudFormation stack inspection. No resources created by those calls.
- [x] Rechecked Board pages, winter Gazette p. 9 and Social Security Code §§106–107. The old India Code file redirected to an HTML shell. Replaced it with the Ministry PDF on page 66. Updated spoken pacing to 1.0, shortened Hindi questions, removed duplicate checklist lines from playback and added warm-process reuse of public questions only.
- [x] SAM lint and strict typecheck passed after quota and voice changes. 49 unit/component tests passed. AWS Lambda's documented shared pool rule prevents reserving nine of ten slots. No quota increase requested. Awaiting assigned permissions and remaining free-credit confirmation.
- [x] User confirmed a balance of 897 credits. No purchases or plan changes. Resumed bounded Sarvam testing. Production build tested on local HTTPS with a self-signed certificate, 14 Playwright cases passed after restoring Chromium. SAM local invocation returned HTTP 200 CHECK_RENEWAL (68068ef0). CloudFormation accepted six template parameters. Added the team access checklist to docs/AWS_ACCESS.md.
- [x] Live voice, 20 December. Real Saaras v4 and Bulbul v4 Flash with Simran on a local HTTPS production build. Chromium mobile emulation via synthetic Hindi and Hinglish microphone clips. 12/12 expected behaviors, including uncertain proof, year clarification and unclear-speech retry. All six groups, work correction, regeneration, undo and reset passed. Browser observed 23 playback starts. Median HTTP recognition 250.5 ms, range 172–492. Median speech response 574 ms including two public prompt reuses. Estimated 4.55 Sarvam credits so far including previews, before tax or provider rounding. No human or phone validation implied.
- [x] Rechecked after balance confirmation. STS still authenticated. Lambda account settings still 10 shared, 10 total. Amplify CreateApp, IAM CreateRole, API Gateway CreateApi and CloudFormation DescribeStacks still denied. Deployment remains blocked by permissions. A new sign-in is unnecessary while this session is valid.
- [x] Generalized spoken-year handling and tested several years. Cache tests confirm that answer confirmations are synthesized separately. All 51 tests passed. Local HTTPS passed 16 Chromium scenarios including denied and granted browser permissions with a virtual input, aborted recognition and full touch recovery. A separate WebKit iPhone 13 emulation passed the touch journey, correction, undo and reset. Reviewed the rendered desktop and mobile screens.
- [x] Rebuilt the SAM application. Final direct SAM invocation returned HTTP 200 CHECK_RENEWAL (dcced6d9, 11 ms handler, 76.46 ms SAM). SAM HTTP smoke passed on 3001 including the correction (9c71ec8d and 1e241003). Node smoke passed. Recording an additional local review using separate SAM evaluation and live Sarvam speech via Node.
- [x] Desktop HTTPS recording complete. captures/chalu-voice.mp4 runs 140.96 s with integrated English captions, live Simran audio and synthetic input. FFprobe confirmed H.264 1280 × 960 and AAC. Reviewed sampled frames, caption timing and the local SAM results 8ca16c84 and 440ee21f. Speech went through Node and evaluation through SAM. See docs/VOICE_DEMO.srt. Localhost regression suite also passed all 16 cases. npm audit reported zero findings.
- [x] Packaged and verified the three Node handler ZIPs. Local frontend ZIP has /api only. An Amplify package requires the real API base. Added the release runbook and updated architecture and test evidence.
- [x] Checked the configured secret bytes, common credential patterns and personal email patterns in 204 candidate files, builds and historical file blobs. No matches. Verified the local markdown links, Git ignore rules, archive integrity for packaged handlers and the frontend consent screen. Original Git metadata contains author emails. The source ZIP omits Git metadata.
- [x] Verified the latest local voice preview on http://127.0.0.1:5180 with API smoke and Sarvam consent visible. Voice is enabled for this loopback session only. Production settings remain untouched. Estimated Sarvam usage for these checks including the recording is about 5.5 credits, subject to rounding. No top-up or plan change.

- [x] Release verification at 16:54 IST. Extracted captures/chalu-source.zip into a new temporary directory without .env or installed dependencies. npm ci, typecheck, all 51 tests, the production build and offline packaging succeeded. STS still authenticated and the quota remained 10 total and 10 unreserved. App, stack and role inspection remained unavailable.

## Deployment retry · 20 December, 17:15 IST

- [x] New team permissions verified with the existing SSO session in Mumbai. No new login. Project discovery succeeded and no matching resources were found. Created the Chalu Amplify app and main branch, HTTP API and first evaluation role. CloudFormation stack inspection remains denied. Proceeding by direct ZIP upload. Limit remains 10 total and 10 unreserved.
- [x] Three dedicated Lambda roles limited to their own log streams, three-day log retention and three Node 22 arm64 Lambda functions created. ZIP checksums verified. Built a separate production frontend package with the Mumbai HTTP API base and passed the browser secret check.
- [x] Four API routes deployed with scoped Lambda invocation permissions, CORS and verified stage limits. An initial 404 during propagation cleared. GET health returned mode lambda. HTTP 200 CHECK_RENEWAL for evaluation fbde65df and correction ffabe401. Invalid input 400, disabled voice 503. The approved origin received the CORS grant and a disallowed test origin did not. Retried the unsuccessful initial Amplify upload with curl via private stdin. Upload returned 200.
- [x] Amplify job 3 succeeded. https://main.d1manq7sst6xy7.amplifyapp.com returned the expected HTML over valid HTTPS. Voice enabled in the speech Lambdas with the private credential and temporary code, capability flags only in evaluate. Missing and incorrect codes returned 403 on both speech routes.
- [x] Lambda code hashes and private settings matched all three intended configurations. Verified three-day log retention and found both successful smoke IDs in CloudWatch. Typecheck and 51 tests passed. Production HTTPS passed 16 Chromium cases and a separate iPhone 13 WebKit touch journey with correction, undo and reset. WebKit returned HTTP 200 from the deployed API for bd59ea83 and 6aafc59a.
- [x] Production voice completed all six groups in mobile Chromium emulation. All 12 synthetic inputs behaved as expected. Median recognition time 418 ms, median playback request 714 ms. Browser observed 23 playback starts. Work correction regenerated the card, exact undo and reset passed. Matched 37 successful request IDs in CloudWatch. Reviewed desktop and mobile rendering.
- [x] Downloaded all 16 Amplify frontend files over verified HTTPS. They were byte-identical to the production package and contained neither the Sarvam API key nor the demo code. The temporary voice code stays in a private, ignored local file. No credentials were added to Git.
- [x] Hosted recording captures/chalu-aws-demo.mp4 complete, 138.68 seconds with Hindi audio and English captions. The deployed site's two evaluation responses matched CloudWatch entries 7e1b1885 and c47f2a9a. Reviewed rendered frames and audio levels. Generated docs/PRODUCTION_DEMO.srt and updated the writeup. Estimated cumulative Sarvam use is 10–12 credits before rounding. No purchase or top-up.

## Remaining team actions

- [ ] Test the live site with a consenting person on physical hardware, including microphone permission, denial, actual volume, noise and pronunciation. Use fictional answers.
- [ ] Check the final form deadline and team verification. Review the recording and latest Board directions. Obtain team authorization for GitHub, YouTube and submission. See docs/SUBMISSION.md.
- [ ] Monitor credit usage and AWS costs. Disable speech and remove deployment grants when judging is over. No budget alarm was created. See docs/DEPLOY.md.

## Chalu V2 · 20 December

- [x] Created redesign/chalu-v2 at d132f41. Inspected the existing screens, microphone, playback, state, consent, evaluation and tests. Keep backend, production infrastructure and V1 hosting unchanged during development. Reviewed design references and licensed Commons photographs.
- [x] Built an isolated assistant layout, a canvas voice orb driven by the existing capture amplitude and a two-column Haq Card with an editable document list. Preserved confirmed choices, source links and undo. No backend changes.
- [x] Added the home page, rights, winter, how it works and about pages, conversation turns and route tests. All unit and browser tests passed.
- [x] Deployed V2 to Amplify (job 4) and repeated the browser tests and a full voice conversation on production. V1 package kept for rollback.
- [x] Recorded the demo with the presenter's voice and prepared the submission folder.
- [x] Published the repository with team approval.
- [ ] Upload the video and submit the form. Both need the team.
