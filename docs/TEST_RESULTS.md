# Chalu verification · 20 December 2026 IST

The test machine ran macOS arm64, Node 24.1.0, npm 11.3.0, Docker and AWS SAM CLI 1.175.0. All assessment data was fictional. No workers or live participants were involved. The tests covered local builds and the public HTTPS deployment. Phone hardware, human speech and field accuracy remain unverified.

## V2 redesign · 20 December 2026

The V2 frontend is live on the same Amplify app through manual job 6. The Lambda functions, API and rules did not change. The V1 package is kept locally for rollback.

| Check | Evidence |
| --- | --- |
| Unit tests | 51 passed |
| Browser tests, local and production | 19 passed on each |
| Direct links | All seven pages return 200 on the live site |
| Hosted voice | A complete conversation using a consenting team member's recorded Hindi answers. Eight recognition requests returned the expected choice or follow-up |
| Judge link | Opened on the live site in desktop and phone-size browsers at the same time. Voice worked with no code typed, and the code left the address bar |
| AWS logs | All 30 voice and result requests in that conversation matched successful Lambda log entries |

The answers were played into the browser microphone by a script. Live speech on a physical phone, noisy sites and testing with construction workers remain outstanding.

## Production verification · AWS Mumbai

The [Amplify frontend](https://main.d1manq7sst6xy7.amplifyapp.com) is connected to the [API Gateway health endpoint](https://9o4drf2ay3.execute-api.ap-south-1.amazonaws.com/api/health). The response reported lambda mode, Sarvam, voice available and rules version 2026-12-19.1. The initial deployment returned a transient 404 as the stage propagated. The subsequent checks passed. The first Amplify upload failed and two pending jobs were cancelled. A new upload succeeded with job 3.

| Production check | Evidence |
| --- | --- |
| AWS configuration | All three Lambda functions active. Checked each deployed code hash against the corresponding ZIP, verified runtime settings and confirmed 3-day retention for all three log groups. Only the two speech functions contain provider credentials. All 16 hosted files matched the build byte for byte and contained neither the Sarvam key nor the voice access code. |
| HTTP API | Four routes. Stage limits 5 requests/s with burst 10 and each voice route 1 request/s with burst 2. CORS preflight allowed the exact Amplify origin. A test origin received no grant. |
| Access and validation | Absent and incorrect codes returned 403 on both speech endpoints. Invalid answers returned 400 and incomplete answers returned the next field. Speech returned 503 in the initial disabled state. |
| AWS smoke | Evaluation fbde65df and correction ffabe401 each returned 200 CHECK_RENEWAL and matched CloudWatch log entries. |
| Automated release checks | Typecheck and 51 tests passed. All 16 Playwright cases passed against hosted HTTPS in 20.5 seconds. Fault tests intercept requests to simulate failures. The separate live run below used the real API. |
| WebKit iPhone 13 emulation | Touch, proof edit, renewal retained, no overflow, undo and reset passed. Both real evaluations returned HTTP 200, bd59ea83 and 6aafc59a. |

### Hosted voice run

The same 12 fictional phrases listed under the local baseline below ran against the Amplify site using touch Chromium at 390 × 844, a synthetic microphone and real Sarvam recognition. Every interpretation matched the expected behavior. There were 23 observed playback starts. This test measures behavior on the scripted inputs and cannot establish field accuracy. Matching all 37 successful application request IDs against CloudWatch confirmed AWS execution for both evaluations, 12 recognitions and 23 speech responses.

| Request type | Count | Median HTTP time | Range |
| --- | ---: | ---: | ---: |
| Speech recognition | 12 | 418 ms | 303–820 ms |
| Speech response including warm question reuse | 23 | 714 ms | 95–1,795 ms |
| Evaluation | 2 | 104 ms | 103–105 ms |

| Field | Candidate or action | ms | Request ID |
| --- | --- | ---: | --- |
| delhi | yes | 820 | 06f3cbb2 |
| ageBand | 18to59 | 419 | d360ce17 |
| workRoute | employer | 417 | 726aa47d |
| days90 | yes | 377 | 0c8a3953 |
| cardEver | yes | 384 | 96e62f69 |
| lastAction | renewalFollowup | 440 | 8b459fda |
| lastAction | yearOrMore | 430 | b9026170 |
| age | yes | 326 | 35c022e1 |
| address | yes | 540 | 6adc2378 |
| work | retry | 303 | 88d911c1 |
| work | unsure | 368 | 2d780da7 |
| work | no | 581 | fef6484d |

The first card, 35855ce7, returned CHECK_RENEWAL. The corrected card, 00d62b69, returned the same reminder and a new contractor action. Both existing proofs remained present. Undo returned exactly the earlier visible card. Reset returned home. The run sent 24.848 seconds of synthetic input and requested 1,982 output characters including repeated questions. The measurements cover HTTP response time and exclude recording and playback duration.

### Production demo and cost estimate

The [captioned walkthrough](PRODUCTION_DEMO.srt) came from a separate desktop run on the real Amplify site. The three synthetic speech inputs yielded yes, a renewal follow-up and no. The two evaluation IDs in the recording, 7e1b1885 and c47f2a9a, returned HTTP 200 CHECK_RENEWAL in 99 ms and 76 ms and matched successful CloudWatch entries. FFprobe measured 138.68 seconds, 1280 × 960 H.264 and AAC. Sampled frames showed the consent screen, question flow, card, correction and actual request summary. See [recording method](DEMO.md).

Total estimated Sarvam use across both full conversations, the previews and both recordings is about 10–12 credits using the rates below. The estimate allows for warm question reuse. No top-up or subscription change was made. This excludes subsequent public traffic. AWS charges were not measured. Throttles are best effort and the testing budget is not an enforced account spending cap.

## Local baseline · live voice

The team selected Simran after comparing these Bulbul v4 Flash samples. Each used the same 123 Hindi characters, 24 kHz MP3 and pace 0.97. Times are one observation per speaker. The shorter sample duration alone says nothing about naturalness.

| Speaker | Synthesis request | Audio duration |
| --- | ---: | ---: |
| Simran | 1,572 ms | 11.664 s |
| Aparna | 1,013 ms | 8.808 s |
| Aditya | 1,087 ms | 10.176 s |

For the assessment, Simran used pace 1.0 with shorter questions, spoken numbers and fewer repetitions. Only the public question audio can be reused within a warm process. The API sends a fresh request for each confirmation and result.

### Six groups with live Sarvam

Playwright Chromium used a 390 × 844 touch viewport. macOS Lekha synthesized these scripted inputs. A Web Audio stream supplied the virtual microphone. The real worklet, resampler and HTTP client sent 16 kHz mono PCM to the local Node server. The server called Saaras v4 in Hindi and parsed the response. The strings below are **test inputs**. The application discards raw transcripts.

| Input in order | Observed interpretation | HTTP ms |
| --- | --- | ---: |
| हाँ, मैंने दिल्ली में काम किया है। | Delhi yes | 332 |
| अठारह से उनसठ | 18–59 | 215 |
| मैं contractor के साथ काम करता हूँ। | Employer route | 259 |
| नब्बे दिन | 90 days or more | 294 |
| हाँ, कार्ड बना था। | Previous card | 186 |
| दो हज़ार तेईस में बना था। | Asked about later renewal | 336 |
| एक साल या ज़्यादा। | At least one year | 492 |
| मेरे पास है। | Age proof present | 172 |
| मेरे पास address proof है। | Address proof present | 239 |
| शायद। | Retry, no accepted answer | 340 |
| मुझे पता नहीं। | Work proof unsure | 242 |
| ठेकेदार का सर्टिफिकेट नहीं है। | Corrected work proof to missing | 231 |

All 12 responses matched their expected behavior, including a clarification and a retry. This small controlled run cannot measure word error rate or predict field accuracy. The user has to confirm each choice. The initial and corrected cards both returned CHECK_RENEWAL in 35 and 28 ms. The next action changed to asking the contractor, the other two proof rows stayed ready, undo restored the previous card and reset returned home.

- Browser request to parsed response, excluding recording and playback duration, took a median 250.5 ms for recognition (172–492 ms). Audio requests took a median 574 ms (10–1,765 ms), including two fixed question reuses at 10 and 17 ms. All 23 playback starts were observed. An audio start event does not measure perceived naturalness, full playback or speaker volume.
- The three auditions and first full run used an estimated 2,175 synthesized characters and 24.634 seconds of recognition. At the [listed Sarvam rates](https://www.sarvam.ai/pricing) of ₹2 per thousand characters and ₹0.49 per minute, the estimate is 4.55 credits before billing rounding or taxes. This is an estimate for that run only, excluding any further recording or operator use. Check the [provider account](https://docs.sarvam.ai/api/platform/billing) for the actual debit.

## Test suite

| Check | Verified result |
| --- | --- |
| npm run typecheck, npm run build, npm audit | Passed. Three Node 22 bundles and the Vite web build. Audit reported zero known vulnerabilities at the time of the run. |
| npm test | 51 passed in four test files. Rules and boundaries, Hindi parsing and numbers, validation, voice authorization, audio framing, provider handling, question cache and UI. |
| npm run test:e2e | 16 passed on localhost in 17.7 s and 16 passed on the local HTTPS production build in 16.9 s. The latter used TEST_ORIGIN=https://127.0.0.1:4443. |
| Chromium | 320, 360, 390, 768 and 1440 px wide. Keyboard operation, 200% CSS zoom, long and incomplete paths, delayed reset, source drawer, retry, edit, undo and stale membership clearing. Rendered desktop and mobile images reviewed. |
| Permission and transport faults | Browser permission overrides with virtual hardware. Denial produced zero uploads. Grant followed by a disconnected recognition request made one attempt. Touch completed both paths. Separate mocked speech errors, five-second stop, no automatic recording, offline evaluation after load and server rejection passed. |
| WebKit | iPhone 13 emulation on local HTTPS. Touch completion, work proof correction, two other proofs retained, unchanged renewal, no horizontal overflow, exact visible undo and reset passed. |
| npm run smoke:api | Local Node returned 200 for evaluation and correction (f6c8a7e8 and 889d2902). Incomplete, invalid and disabled speech checks passed. |

## Initial AWS attempts and local SAM evidence

| Scope | Observed result |
| --- | --- |
| AWS account, Mumbai | IAM Identity Center session and STS valid. Lambda GetAccountSettings reported 10 concurrent executions and 10 unreserved. CloudFormation ValidateTemplate accepted the six parameters. |
| Quota | Removed the nine reservations from the SAM template. The [documented unreserved capacity requirement](https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html) precludes that reservation plan. No quota increase requested. The first attempt stopped before Lambda creation. The subsequent direct deployment used shared concurrency. No quota increase was needed. |
| AWS write attempts | AccessDenied on Amplify CreateApp, API Gateway CreateApi, IAM CreateRole and S3 CreateBucket. Stack inspection and app discovery also denied. The later team permission grant allowed the direct deployment documented above. See [access requirements](AWS_ACCESS.md). |
| SAM CLI and Docker | sam validate --lint and sam build passed. Direct invocation of EvaluateFunction returned 200 CHECK_RENEWAL, request dcced6d9, handler 11 ms and SAM duration 76.46 ms. An earlier invocation emitted a next-invocation diagnostic after returning a result. The final rerun completed cleanly. |
| SAM HTTP API at 127.0.0.1 port 3001 | GET health returned mode sam. POST evaluate 9c71ec8d took 419 ms and the corrected request 1e241003 took 505 ms, both 200 CHECK_RENEWAL. Missing input returned incomplete, invalid input returned 400 and disabled speech returned 503. |

## Remaining checks

Repeat the [release checks](DEPLOY.md) with a consenting adult on a physical phone. Test a quiet room, noisy input, device mute, denied permission, interrupted networking, spoken correction, reset and naturalness. Do not collect identity documents or store real recordings. AWS Transcribe and Polly remain optional and untested live.

## Earlier local desktop demo evidence

In a second run, desktop Chromium used a local HTTPS web build with the evaluation route proxied to the SAM HTTP server and speech to the Node adapter. The three live recognition calls returned yes, renewalFollowup and no. SAM returned 200 CHECK_RENEWAL twice, request IDs 8ca16c84 and 440ee21f. The first card had uncertain work proof and the second offered a contractor action. Six playback requests included three previously cached questions. The additional synthesis involved 430 characters, plus three clips limited to five seconds each. Estimated cumulative use including auditions and the full first run is about 5.5 credits before provider rounding. No account balance was queried. FFprobe reported a 140.96 s H.264 video at 1280 × 960 with AAC audio. Frame sampling confirmed the visible captions and request IDs. No physical listening test is claimed.
