# चालू · Chalu

Chalu is a Hindi preparation guide for Delhi construction workers and volunteers sharing a phone. A short check ends with an unofficial **हक़ पर्ची**. It gives a next action, distinguishes the issue date from the last renewal, and links to the Board. No membership, payment, assistance, application or entitlement is verified.

**[Open the live Chalu demo](https://main.d1manq7sst6xy7.amplifyapp.com)** · AWS Mumbai · 20 December 2026

Choose **बटन से जवाब दें** to try the full assessment without a code. Judges can open the judge link from the submission form, which unlocks voice for that tab with nothing to type. Otherwise choose **बोलकर शुरू करें** and enter the team's private demo code at consent. Use fictional answers. The public site never needs your AWS or Sarvam credentials.

The Amplify site uses a deployed API Gateway HTTP API and three Lambda functions. The six-group conversation with Simran passed over production HTTPS using synthetic Hindi and Hinglish answers. All 37 request IDs from that run matched successful Lambda logs. Physical phone and human speech testing remain outstanding.

The V2 site has a home page, voice assistant, Haq Card and four short information pages, each with its own link. [Submission folder](submission/WRITEUP.md) · [Demo script](docs/DEMO.md) · [Measured results](docs/TEST_RESULTS.md) · [Deployment](docs/DEPLOY.md) · [AWS access](docs/AWS_ACCESS.md) · [Submission checklist](docs/SUBMISSION.md) · [AI and asset credits](CREDITS.md)

## Start here

Use Node 22.12+ on the 22 LTS line or Node 24 and npm. The tested machine used Node 24.1.0 and npm 11.3.0. Run these commands at the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite proxies /api to 127.0.0.1:8787. Both ports must be free. Use another terminal for the checks.

```sh
npm run smoke:api
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts the dev servers if needed. Screenshots are saved under ignored `captures/`. The clean install uses the checked-in npm peer resolution setting because npm 11.3 crashed on optional Vitest peers. The normal install command is `npm install`. The lockfile is committed. For a guided example see [the demo](docs/DEMO.md). See [test evidence](docs/TEST_RESULTS.md), [build status](BUILD_STATUS.md) and [credits](CREDITS.md).

## Architecture

```mermaid
flowchart TD
  H["Amplify Hosting · Mumbai"] --> UI["Browser · React, Hindi questions and Haq Card"]
  UI -->|HTTPS| G["API Gateway HTTP API · Mumbai"]
  UI -->|connection failure after load| R["Shared TypeScript rules in browser"]
  G -->|health and evaluate| E["Evaluate Lambda · deterministic rules"]
  G -->|recognize| I["Recognition Lambda · short PCM to WAV"]
  G -->|speak| O["Speech Lambda · approved Hindi templates"]
  I -->|hi-IN| S["Sarvam Saaras v4"]
  S -->|transcript processed server-side| I
  O --> T["Sarvam Bulbul v4 Flash · Simran"]
  I -->|candidate or retry| UI
  T -->|MP3 via speech handler| UI
  E -->|next field or checklist| UI
```

The diagram shows the deployed architecture. Local Vite serves the same frontend. The Node adapter and SAM can each run the HTTP handlers locally. The test record distinguishes what ran on each path.

## What runs where

- React, Vite, Motion, CSS and self-hosted fonts render one question at a time. The six groups have conditional follow-ups. Each tap is confirmation. Voice candidates need an explicit confirmation. Back, corrections, one-step undo and नई जाँच are available. Reset aborts pending work and drops application state. Reload also starts fresh.
- The browser imports only pure code from `api/src/shared` through `@shared`. The validators, decision table, source references, speech templates and deltas are deterministic. When a connection fails after load the same evaluator runs locally. An HTTP rejection or incompatible rule version blocks that result. Refresh after updating both builds. A cold offline launch needs the web assets.
- `api/src/local.ts` maps HTTP requests to the Lambda handlers. GET /api/health returns the selected mode, configured capabilities and rules version. POST /api/evaluate takes only an answers object and returns a card or the next missing field. See [the fictional event](events/evaluate.json). The application keeps no worker database, profile, analytics or audio archive.
- POST /api/recognize accepts a field and a short hi-IN 16 kHz mono signed little-endian PCM clip, encoded in base64. AudioWorklet collects mono samples and OfflineAudioContext resamples. For Sarvam, the backend wraps PCM in a mono WAV and sends a short multipart request to Saaras v4. In AWS mode it streams paced chunks to Transcribe. Each transcript maps to one allowed answer or clarification. No raw transcript is returned. Recognition is a limited phrase parser. Ambiguous speech should be confirmed by touch.
- POST /api/speak permits only a known question, confirmation or re-evaluated result. The default speaker is Simran on Bulbul v4 Flash. The optional AWS provider uses Polly Kajal neural Hindi MP3. Playback revokes temporary URLs. Only the normalized choice is read back. Do not give personal numbers, names or bank details. When enabled, the selected provider processes audio and approved prompts. The UI names that provider. Requests carry X-Voice-Provider so a change of provider requires reloading and new consent. No automatic provider switching. The app makes no promise about provider retention.
- Lambda handlers share no user state. Request bodies, speech and codes stay out of application logs. Only the route, short request ID, elapsed milliseconds and success flag are logged. Do not enable body tracing, request dumps or browser recordings with real data.

## Local AWS SAM

With Docker running and AWS SAM CLI installed, run the following. This workspace has an ignored virtual environment with SAM CLI 1.175.0. To recreate it use `uv venv --python 3.12 .venv` and `uv pip install aws-sam-cli==1.175.0`. Skip the activation line for a system installation.

```sh
source .venv/bin/activate
export AWS_DEFAULT_REGION=ap-south-1
export SAM_CLI_TELEMETRY=0
npm run build
sam validate --lint
sam build
sam local invoke EvaluateFunction --event events/evaluate.json
sam local start-api --port 3001
```

Port 3000 was occupied during testing. The original `sam local start-api --port 3000` also works on a free port if the proxy and smoke target match. Stop any existing Vite on 5173 before starting this alternative frontend.

```sh
API_BASE=http://127.0.0.1:3001/api npm run smoke:api
API_PROXY=http://127.0.0.1:3001 npm run dev -w web
```

The three `api/dist/*/index.js` outputs are self-contained CommonJS esbuild bundles for Node 22. SAM copies them as-is, so a missing package.json message during copying is expected. Run the builds again after changing backend code. The HTTP API handles OPTIONS, origin filtering and throttling. Evaluation has logging permissions only. The SAM template includes optional Transcribe and Polly permissions. The deployed Sarvam functions have only log-stream permissions for their own groups. See [deployment and cleanup](docs/DEPLOY.md).

## Sarvam voice · default

Use the ignored root `.env` (copy `.env.example` if absent). The API loads it on startup. Keep `VOICE_PROVIDER=sarvam`. Configure `SARVAM_API_KEY` privately on the backend. Never put the key in a VITE variable, browser, chat, Git or recording. Sarvam usage may incur charges. Review terms, handling and spend first.

- Run `npm run preview:voice` for three paid readings of the same fixed Hindi sample with no microphone or personal information. The three MP3s are under ignored `captures/`. Select `SARVAM_SPEAKER=simran_hi_conversation` (default), `aparna_hi_customer` or `aditya_hi_conversational` after listening. All use Bulbul v4 Flash, Hindi, pace 1.0 and 24 kHz. The original audition used pace 0.97. The same words make speaker comparisons easier.
- Use `npm run smoke:voice -- /private/path/answer.pcm` with a consenting adult's short answer. The format is described below. This invokes the selected provider's actual handlers and checks that audio and a supported choice come back. A passing mock test cannot establish how a voice sounds.
- Start with `VOICE_ENABLED=true npm run dev` for this session only. Use loopback only and keep the backend private. After consent each question plays automatically. Tap the mic to answer. The next recording always requires another tap. Choose touch at any point. A local Hindi system voice, when available, is explicitly labelled फ़ोन and requires a manual listen action. Clear the session with नई जाँच.
- Missing keys, a rejected demo code, unsupported speech, timeout or provider failure leave touch available. A missing key makes the Sarvam capability unavailable even when VOICE_ENABLED is true. Disable voice again after use.

Provider contracts — [Saaras speech recognition](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api), [Bulbul synthesis](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api), [Hindi voice guidance](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices). Live recognition and playback measurements are in [the test record](docs/TEST_RESULTS.md).

## Privacy and limits

Only the six assessment groups and their conditional answers are used to generate the checklist. Answers are held in page memory. On a shared device, select **नई जाँच** before handing over the phone. The application does not persist sessions. Reset cannot recall requests already sent, erase a provider’s records or clear screenshots and browser history. Do not record or upload private examples.

The microphone starts on a tap and collects up to five seconds. With voice enabled, the speech provider processes the short clip or generated question, confirmation and checklist text. A warm server can reuse audio for fixed public questions only. There is no free-form advice or worker lookup. The phrase parser can miss accents, background noise, negation or unusual dates. Confirm the suggested answer, change it or switch to touch. A working connection is required for Sarvam. Physical handset testing and field validation are pending.

## Optional AWS voice test

Use an authorized temporary local AWS profile, with permission for both operations in Mumbai and approval for service charges. Do not paste credentials into files or chat. Use a consenting adult teammate answering the Delhi question with a simple हाँ. Prepare a private, headerless sample outside the repo. The smoke script calls both real handlers with a process-local test flag. No clip or transcript is printed.

```sh
export VOICE_PROVIDER=aws
export AWS_PROFILE=team-demo
export AWS_REGION=ap-south-1
aws sts get-caller-identity --query 'length(Account)' --output text
ffmpeg -i /private/path/answer.wav -t 5 -ac 1 -ar 16000 -f s16le /private/path/answer.pcm
npm run smoke:voice -- /private/path/answer.pcm
```

Only after a successful smoke test, restart with `VOICE_ENABLED=true npm run dev`. This uncoded mode is for localhost only. Never tunnel it or bind to a public interface. Health reports configuration, not an ongoing provider probe. Stop the server to disable it. Delete private samples after testing. Shell environment variables override the root .env. No server secret belongs in VITE variables.

If access fails, check the temporary profile session, permissions, service availability and region before retrying. No automatic regional failover. If the microphone is denied, the clip is silent, the request times out or playback is blocked, use the visible buttons, or use सुनें after a user gesture. Microphone capture requires localhost or HTTPS. Test with real phone speakers before claiming audible output.

## Recording a demo

`scripts/capture-demo.mjs` drives the app in Chromium, plays recorded answers into the microphone and saves the screen, the app's replies and event timestamps under ignored `captures/`. It records real recognition and speech, so it uses Sarvam credit. Set `ANSWERS`, `OUT` and `BASE`. A hosted `BASE` also needs `DEMO_CODE_FILE`.

## Scope and sources

The [Board's registration page](https://bocw.delhi.gov.in/bocw/registration), [renewal guidance](https://bocw.delhi.gov.in/bocw/renewal-membership), [document procedure](https://bocw.delhi.gov.in/bocw/procedure-registration-and-renewal-membership), [district contacts](https://bocw.delhi.gov.in/bocw/contact-us) and [Social Security Code §§106–107](https://www.labour.gov.in/static/uploads/2025/07/b0620548445580767b5c0d18c95c26f7.pdf#page=66) inform the snapshot reviewed on 20 December 2026. The basic first-registration check uses ages 18–59 and 90 days in the preceding 12 months. Special circumstances and prior membership need Board review. A calendar year alone cannot establish renewal.

The winter panel covers the dated [Delhi order](https://delhi.gov.in/sites/default/files/centralized-cos/scan_0019_compressed.pdf#page=9) and [dated context](https://www.businesstoday.in/latest/trends/photo/delhis-42-day-construction-freeze-what-stops-whats-exempt-and-what-a-daily-wage-worker-loses-572662-2026-12-11). Its 42 days are calendar dates, never presumed missed work. Recheck the scanned order, exceptions, superseding directions and Board links before public release. The source registry is in `api/src/shared/sources.ts`. Update dates only on review and bump the rule version across both builds.
