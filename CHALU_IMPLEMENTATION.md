# Chalu / चालू — Winter Hacks implementation brief

**Build target** • A working Hindi-first phone experience for Delhi construction workers and volunteers.  
**Prepared** • 19 December 2026, IST. The team has about one day.  
**First release** • A worker answers six short steps, hears a personalised preparation checklist, corrects one answer and sees exactly what changed.

## 0. Start here in VS Code

Place this file at the root of a fresh project. Open that folder in VS Code. Give Codex or Claude Code the following instruction.

~~~text
Read CHALU_IMPLEMENTATION.md completely. Implement this working prototype in this workspace now. Inspect the repo, instructions and installed tools first. Preserve existing files and keep an honest event-period history. Create BUILD_STATUS.md with milestones, commands, evidence, blockers and the next action. Start with the deterministic shared engine and a complete tap-through UI. Run that locally, then implement AWS voice input, read-aloud, visual polish, tests and delivery docs. Continue through the milestones without waiting for phase approvals. If a service or credential is missing, keep building everything independent of it. Never invent a live API result. Use the real local engine for fallback and show which capabilities actually ran. Do not print secrets, access real worker records, deploy billable resources, publish or submit on my behalf without authorization. Run tests and production builds, inspect the UI at phone and desktop sizes when possible, fix failures, and report exact run commands and remaining limitations. Deliver working files, not a second plan.
~~~

If an agent loses context, ask it to read this file and BUILD_STATUS.md, inspect the working tree and continue from the first incomplete acceptance test. The document is self-contained. No prior research attachment is needed to build.

## 1. Product and scope

Delhi's winter pollution restrictions can interrupt paid construction work. A worker at a labour chowk may know the year a card was issued but have no idea when it was last renewed, or what evidence to take to a help desk. Chalu gives them a short, spoken route through that uncertainty. A volunteer can reset the same phone for the next worker.

**One-line pitch**  
“जब काम रुकता है, तो अगला कदम साफ़ होना चाहिए। चालू आपकी बात सुनकर बताता है कि लेबर कार्ड के लिए क्या जाँचें और कौन से कागज़ तैयार रखें।”

The **Haq Card / हक़ पर्ची** is an independent, unofficial preparation summary. It must never resemble a government ID, include a seal, display an approval, or claim a verified membership, benefit, payment or application. Use conditional language, a reason, a next action and a link to the responsible authority. Keep the most helpful action visible without scrolling.

### What success looks like

1. Start directly from the first screen using voice or touch. No login, intro gate or mandatory scrolling.
2. Confirm or correct the interpreted answer. A denied microphone permission never blocks the check.
3. Distinguish when the card was first issued from the most recent renewal. A year alone never proves current membership.
4. Show a personalised, source-linked Haq Card. Read it in Hindi. Edit one answer and immediately explain the resulting change.
5. Give a volunteer a clear **नई जाँच** action that removes the previous person's data and audio from the app.
6. Demonstrate a real AWS request and its result. Record a public or unlisted YouTube video under three minutes, aiming for 2:40–2:45.

### Scope decisions to ship today

- Use **TypeScript throughout** for this fast build. The research proposed Python. Using one language lets the browser and Lambda share identical tested rules and avoids a second deployment toolchain. If a working Python engine already exists, keep it and implement the same HTTP contract without duplicating the logic.
- Use memory-only sessions and a stateless API. No database, S3 audio uploads or user profiles are needed for this prototype. Refresh starts over. Explain this before starting.
- No Bedrock, free-form legal advice, generative decision-making, online form submission, WhatsApp, phone calls, SMS, document OCR, upload field, payment or benefit lookup.
- Hindi throughout the essential journey. Add English subtitles to the judging video. A full English UI, print layout and optional session count come after the complete Hindi experience.
- One small winter context section. Keep a wage illustration optional and separate from the worker's result. Never show a guessed loss or compensation.
- Use real data only from the reviewed public sources in section 3. Use fictional scenarios and consenting adult teammates in testing and recording.

## 2. Build sequence

The hour estimates are planning targets for overlapping work. Protect the final recording and submission window. If starting late, drop optional work first.

| Elapsed | Work | Exit test |
|---|---|---|
| 0–30 min | Inspect folder. Set up repo, scripts, types and initial sources. In parallel, test one short Hindi utterance and one Polly line using the team's AWS profile. | Know if cloud voice works. Local app starts either way. |
| 30–90 min | Implement and test the pure engine, the state machine, six plain screens and result editing. | A tap-only user can complete the 2023 scenario and change proof status. |
| 90–120 min | Wire the first real speech round trip and exercise an actual Lambda handler through SAM where available. | One answer can be confirmed or corrected. If cloud speech fails, keep tap + read-aloud work moving. |
| 2–5 h | Finish mobile UI, replay, result, Hindi copy, source links, assistant prompts and parsing. | All branches usable, errors recoverable, no blank screens. |
| 5–7 h | Integrate actual AWS requests and test deployed HTTPS or local SAM. Verify on a phone. | End-to-end result, audio failure recovery and reset work. |
| 7–9 h | Refine typography, photograph, transitions, waveform, change highlight and winter timeline. | Clear at 360 px and on a large recording screen, with reduced motion. |
| 9–11 h | Test all branches. Measure a few real runs. Fix critical issues. Freeze features. | Tests pass, clean build, screenshots inspected, real limitations written down. |
| 11–13 h | Record, subtitle, write README and short submission, verify links. | Video under 3 minutes and submission package ready for team review. |

**Calendar guardrail** • Event page says Sunday 20 December 2026, midnight IST. Check the actual form. Aim to freeze features by 13:00 IST Sunday and submit by 20:00 IST Sunday. Rotate for rest. If only four hours remain, ship tap flow + Lambda/SAM + Hindi read-aloud where working + correction + source links, then record.

**Ownership** • For four people, A owns engine, source review and tests. B owns AWS and speech. C owns the interface and motion. D owns field feedback, QA, subtitles and submission. For three, C and D combine. For two, split engine/AWS and UI/video, then test together. Solo, follow the table in order and skip all stretch features.

## 3. Source file and rule boundaries

Create `api/src/shared/sources.ts` with stable IDs, a Hindi label, public URL, supported claim, checkedOn (ISO date), and any relevant effective dates. These are research references as of 2026-12-19. Recheck for superseding orders before filming or releasing publicly. Do not change checkedOn merely because an app is rebuilt.

| ID | Authority and URL | Scope of use |
|---|---|---|
| CODE106 | [India Code, Code on Social Security 2020, sections 106–107](https://www.indiacode.nic.in/indiacode/bitstream/123456789/16823/1/aA2020-36.pdf#page=67) | For first registration, 18 completed and below 60, at least 90 days of qualifying work in the preceding 12 months. Existing members have additional provisions and exceptions. Refer complex cases. |
| REG | [Delhi Board registration](https://bocw.delhi.gov.in/bocw/registration) | Local registration guidance and official registration/renewal instructions. Use the more precise age boundary above. |
| RENEW | [Delhi Board renewal](https://bocw.delhi.gov.in/bocw/renewal-membership) | The Board describes annual renewal, 90 days of construction work and district-office support. Self-reported dates only prompt a reminder. |
| DOCS | [Delhi Board procedure](https://bocw.delhi.gov.in/bocw/procedure-registration-and-renewal-membership) | Examples of age and local address evidence and work certificates. Distinguish employed workers from labour chowk workers. Verify the current route and alternatives with the Board. |
| HELP | [Delhi Board district contacts](https://bocw.delhi.gov.in/bocw/contact-us) | Offer a direct link to district offices. Do not invent helplines, office hours or addresses. |
| WINTER | [Delhi Government winter order, dust controls](https://delhi.gov.in/sites/default/files/centralized-cos/scan_0019_compressed.pdf#page=9) and [dated context](https://www.businesstoday.in/latest/trends/photo/delhis-42-day-construction-freeze-what-stops-whats-exempt-and-what-a-daily-wage-worker-loses-572662-2026-12-11) | Delhi NCT, 10 Dec 2026 to 20 Jan 2027 inclusive, 42 calendar days. Exceptions include urgent government and emergency work. Do not infer days a person missed. |

The old research used an inclusive 18–60 band. Use **18 through 59** for the basic new-registration check. A worker aged 60+ with past membership may have other rights. Preserve the district contact and refer for review. Treat uncertain work history, special circumstances or conflicting official instructions as needing confirmation. Never produce a categorical denial.

**Relief copy** • “इस जाँच से किसी भुगतान या सरकारी सहायता की पुष्टि नहीं होती।” Do not hardcode an amount, claim that a relief scheme exists or assert no scheme has been announced. Link a dated government relief update only after verifying it applies to this period.

## 4. User experience and Hindi copy

### Entry

Use one focused hero, with the product available immediately. Display the wordmark **चालू**, a small **दिल्ली • निर्माण श्रमिक** context line and a clear heading **लेबर कार्ड की जाँच कहाँ से शुरू करें?** Supporting copy **कुछ आसान सवालों के जवाब दें। जानें कि क्या जाँचना है और कौन से कागज़ तैयार रखें।**

Primary action **बोलकर शुरू करें**, secondary **बटन से जवाब दें**. Explain **यह सरकारी सेवा नहीं है। अपना आधार नंबर, बैंक की जानकारी या ओटीपी न बताएँ।** Give a short optional audio introduction. No identifier input. Before enabling the mic, explain that a short recording goes to AWS for speech recognition. Show a clear opt-out to touch mode.

Below the first screen, an optional compact editorial panel explains the winter restriction and links the dated source. If adding a calculator, use only locally entered missed paid days × the worker's own daily wage. Ask for neither in the main check. Label it an illustration, keep it in memory, distinguish calendar days from missed wages, and omit financial values from the Haq Card and logs.

### Six steps with conditional subquestions

Render one short question at a time. A group can include a follow-up. Use the six group indicators without promising exactly six microphone interactions. Include Back, Repeat, Switch to touch and a visible exit. Unknown is a valid answer. Skip irrelevant steps.

| Group | Spoken Hindi | Visible options and behaviour |
|---|---|---|
| 1. Scope | क्या आपने दिल्ली में निर्माण का काम किया है? | हाँ / नहीं / पता नहीं. Clarify Delhi NCT. No or unknown gives a scope or help card. |
| 2. Age | आपकी उम्र किस दायरे में है? | 18 से कम / 18 से 59 / 60 या ज़्यादा / पता नहीं. Never ask for birth date. Outside the basic band, show a kind referral and stop this basic check. |
| 3. Work | आप किस तरह काम करते हैं? | ठेकेदार या कंपनी के साथ / मज़दूर चौक से / अन्य / पता नहीं. Optional trade chips e.g. मिस्त्री, बेलदार, पेंटर. No exclusion based solely on trade wording. |
| 4. Days | पिछले 12 महीनों में आपने कम से कम 90 दिन निर्माण का काम किया है? | हाँ / नहीं / पता नहीं. Preserve uncertainty. Do not equate months with days. |
| 5. Membership | क्या आपका दिल्ली निर्माण श्रमिक बोर्ड का कार्ड कभी बना है? | हाँ / नहीं / पता नहीं. If yes, ask 5a. If no, remove all earlier renewal answers. |
| 5a. Recency | पिछली बार कार्ड कब बना या रिन्यू हुआ था? | एक साल से कम / एक साल या ज़्यादा / याद नहीं. If only the issue year is given, ask whether it was renewed afterwards. Recognise an explicit recent renewal even when first issue was in 2023. |
| 6. Preparation | इनमें से कौन से कागज़ आपके पास हैं? | Separate three-state choices for उम्र का प्रमाण, दिल्ली के पते का प्रमाण, काम का प्रमाण. Each can be मेरे पास है / नहीं है / पता नहीं. Read each option on request. |

Voice read-back pattern • **मैंने सुना, “एक साल या ज़्यादा।” क्या यह सही है?** Buttons **सही है** and **बदलें**. Speak the parsed meaning only. Never echo a raw phrase that could include an identifier. Direct taps are explicit confirmation and need no second tap. Provide a voice replay control with a visible label.

### Result and correction

Use **आपकी हक़ पर्ची** with a small **जानकारी के लिए • सरकारी प्रमाण नहीं** line. The result contains one headline, one sentence explaining it, one prominent next step, three preparation rows when applicable, and sources under **यह क्यों बताया?**. Make **सुनें**, **जवाब बदलें**, **बोर्ड के संपर्क** and **नई जाँच** real controls. Always say **हम बोर्ड का रिकॉर्ड नहीं देख सकते।** in the result and include the caveat in the spoken summary.

**Hero demonstration** • Fictional worker, Delhi, 18–59, employed through a contractor, 90+ days, card last issued in 2023 with no renewal since. Confirm the last renewal was over a year ago. Age proof and address proof available, work proof initially unknown.

1. Show **रिन्यूअल की तारीख जाँचें** with the annual-renewal explanation, last-action answer and Board link.
2. Tap the work-proof row or say the supported correction while editing that row. “ठेकेदार का सर्टिफिकेट नहीं है।”
3. Read back **काम का प्रमाण आपके पास नहीं है। सही है?** Only on confirmation move the row to **जुटाना है**, highlight it, and update the next action to **ठेकेदार से काम का प्रमाण पूछें। ज़रूरत हो तो बोर्ड से विकल्प की पुष्टि करें।**
4. Keep the renewal reminder and the other two rows stable. Show a compact before/after message. Read the new action once. Provide undo. No card status is inferred from document possession.
5. For the labour chowk route, suggest asking a registered construction worker union about documentation with a Board source. Do not claim that every worker needs a contractor certificate or that missing it disqualifies anyone.

### State machine

~~~text
home → consent if microphone requested → step → review voice choice → confirm → next step → result
step → tap choice → next step
result → edit one field → confirm → evaluate again → highlight diff → result
any step → back / retry / touch mode / start over
~~~

While recording show **सुन रहा हूँ**, while processing **जवाब समझ रहा हूँ**, on low confidence **ठीक से समझ नहीं आया। फिर बोलें या बटन दबाएँ।** Offer touch alternatives immediately. Keep focus on the new question. Never auto-record the next answer. Stop playback before a recording and ignore responses from cancelled requests or earlier steps.

## 5. Visual direction and motion

Aim for the editorial photography, expressive type and intentional transitions associated with Awwwards sites. Use an original composition. The worker must be able to start in one tap from the hero. The interaction screens should feel calm and familiar. Treat the interface itself as the demo.

### Design system

| Token | Value and use |
|---|---|
| Paper | #F6F2E9 main background, with subtle natural texture only on the intro |
| Ink | #172820 primary text and dark panels |
| Forest | #224A39 actions with ivory text |
| Saffron | #F2B654 active recording accent and selected options with dark ink |
| Clay | #984A24 for the renewal reminder and thin rules on paper |
| Fonts | Noto Sans Devanagari for Hindi, Manrope for Latin UI, Instrument Serif for one optional English editorial heading. Self-host licensed font files or use Fontsource and credit them. |
| Layout | 8 px spacing rhythm, 20 px mobile margins, 56 px touch rows, 16 px minimum supporting text, 20–24 px answers, 28–38 px question, 1.45–1.65 Hindi line height. No clipped vowel signs or letter spacing in Hindi. |

- **Landing** — On desktop use an asymmetrical 45/55 split with a warm, licensed documentary photo of a worker at a Delhi winter building site on the right. On mobile keep the CTA above the fold, then crop the photo to a shallow, intentional landscape frame. Use real team photography with permission or a licensed asset in the repo. Record creator, URL and license in CREDITS.md. If unavailable, use a designed typographic hero with the 42-day calendar motif. No broken images or unrelated stock pictures.
- **Questions** — Phone width first. On desktop centre the question in a generous 560 px column beside a quiet summary of confirmed answers. One large push-to-talk button with a 6–8 bar audio-level indicator, useful progress and tap choices. Use the microphone only after an explicit user action. Plain labels remain visible even with screen readers and sound off.
- **Result** — A warm paper checklist with a narrow amber reminder, generous separation and distinct text for ready, missing and unknown states. Use one clear next action. No green approval stamp, identity number, emblem or official-looking QR.
- **Motion** — Use Motion for React via `motion/react` and CSS. Hero text rises 12 px over 400 ms once. Calendar shows 42 tiles grouped by week, with dates in text. Crossfade questions over 160–220 ms. Feed the wave from actual mic levels. On correction, animate only the affected row and next step for 280 ms with a temporary highlight and an aria-live change announcement. Stop animation on idle. Respect prefers-reduced-motion. Avoid scroll locking, heavy video, loader delays and elaborate 3D.
- **Usability** — Human-readable Hindi, keyboard controls, visible focus, meaningful alt text, text contrast of at least 4.5:1 for ordinary text, non-colour state clues. At 320, 360, 390, 768 and 1440 px no horizontal overflow or covered buttons. Test 200% zoom, long Hindi strings and denied permissions. Phone controls must remain above the bottom safe area.

## 6. Project structure and execution

Use an npm workspace with `web` and `api`, Node 22.12+ or compatible supported LTS, TypeScript strict, Vite/React, CSS variables and Tailwind if helpful. Use Vitest, Testing Library, Playwright and AWS SAM CLI. Keep the UI dependency list small. Pin compatible versions in package-lock.json. Use npm packages from their normal registry. Preserve the user's source file when scaffolding into a nonempty folder.

~~~text
CHALU_IMPLEMENTATION.md
BUILD_STATUS.md
README.md
CREDITS.md
.env.example
.gitignore
package.json
package-lock.json
template.yaml
web/
  src/
    App.tsx
    views/{Home,Check,Result}.tsx
    components/{MicButton,AnswerChoices,ProofRow,SourceDrawer,WinterStory}.tsx
    state/flow.ts
    audio/{capture,playback}.ts
    lib/api.ts
    styles.css
  public/
    audio/pcm-worklet.js
    images/
  vite.config.ts
api/
  src/
    shared/{types,sources,copy,evaluate,parse,validate}.ts
    handlers/{evaluate,recognize,speak}.ts
    aws/{transcribe,polly}.ts
    local.ts
  test/
tests/e2e/
scripts/
  build-api.mjs
  smoke-voice.mjs
  smoke-api.mjs
docs/
  TEST_RESULTS.md
  DEMO.md
  SUBMISSION.md
~~~

If the browser is offline after the application loads, the tap flow must still run. Make the delivery mode visible only when needed, e.g. a small Hindi status line for local-only mode.

Use an explicit workspace import/alias for shared source files. The web app can import only pure modules under `api/src/shared`. No AWS SDK clients, environment reads or backend secrets in that directory. Bundle each Lambda handler with esbuild into its own deployable folder, including its AWS SDK dependencies, targeting Node 22 and CommonJS with exported handler. Point SAM CodeUri at these build outputs with `index.handler`. Ensure assets are included. Use Zod or equivalent runtime validation. Configure Vite to proxy `/api` to the local HTTP server. Provide a non-Docker local path for initial development.

### Required root commands for the agent to implement and actually run

~~~bash
npm install
npm run dev
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

- `dev` starts web on localhost:5173 and a lightweight server on localhost:8787 using the same service functions as the Lambda handlers. No AWS credentials required for touch mode. Print URLs and selected capability mode. Do not fight occupied ports silently.
- `test` is non-watch. `build` builds web/dist and all Lambda bundles. `test:e2e` launches local test servers independently or connects to a checked running instance. Document any additional bootstrap in README. Prove reproducibility with `npm ci` from the lockfile before final handoff.
- Provide `npm run smoke:api` that checks a real endpoint using a fictional scenario. Provide `npm run smoke:voice -- path/to/team-sample.pcm` for an explicit credentialed test of Polly and Transcribe. Never claim live speech from fixture-based tests.
- Use `VITE_API_BASE=/api` in local dev. In the cloud use the API origin plus `/api` once. Keep `VOICE_ENABLED=false` server-side by default in local mode. Set it only after credentials and service tests succeed. Provide capability flags to the app, and fall back if a service fails mid-session. Never put AWS access keys or a private token in VITE variables.

## 7. Shared data and decision logic

Use discriminated types. Absence means unanswered. A deliberate “unsure” is an answer. Store only structured choices in the current in-memory session. Re-evaluate from all confirmed choices after every edit. Never trust status or reason text supplied by the client.

~~~ts
type Tri = "yes" | "no" | "unsure"
type Proof = "age" | "address" | "work"
type Answers = {
  delhi?: Tri
  ageBand?: "under18" | "18to59" | "60plus" | "unsure"
  workRoute?: "employer" | "chowk" | "other" | "unsure"
  days90?: Tri
  cardEver?: Tri
  lastAction?: "underYear" | "yearOrMore" | "unsure"
  docs?: Partial<Record<Proof, Tri>>
}
type Outcome = "OUT_OF_SCOPE" | "CHECK_WITH_BOARD" | "PREPARE_REGISTRATION"
  | "CHECK_RENEWAL" | "CHECK_RECORD"
type Card = {
  outcome: Outcome
  headlineHi: string
  reasons: { code: string, textHi: string, sourceIds: string[] }[]
  documents: { key: Proof, state: Tri, actionHi: string }[]
  nextActionHi: string
  disclaimerHi: string
  sourceIds: string[]
  rulesVersion: string
}
~~~

Implement `nextStep(answers)`, `validateAnswers(input)`, `evaluate(answers, asOfIST, rules)`, `diffCards(before, after)` and `parseAnswer(field, transcript)` as pure, individually tested functions. Use IST dates for event copy and inject the clock during tests. Never infer an anniversary solely from a calendar year. Do not mutate answers in place.

### Resolution order

| Priority | Condition | Behaviour |
|---|---|---|
| 1 | Contradiction, invalid enum, unexpected fields or required answer absent | Reject invalid payload with a safe error. Return the next relevant question for incomplete valid flows. No final result on accidental omissions. |
| 2 | delhi=no | OUT_OF_SCOPE. Explain Delhi-only scope and suggest checking the relevant state board. Do not decide other states' rules. |
| 3 | delhi=unsure or ageBand other than 18to59 | CHECK_WITH_BOARD. Explain the uncertain fact or new-registration age band. End the basic flow with referral and edit controls. |
| 4 | days90=no/unsure or cardEver=unsure | CHECK_WITH_BOARD. State what must be checked. Missing proof does not equal insufficient work. Retain secondary renewal reminders when applicable. |
| 5 | cardEver=no, days90=yes, basic scope/age met | PREPARE_REGISTRATION. Mention only that the basic answers match the published starting criteria. Confirm route with Board. |
| 6 | cardEver=yes and lastAction=yearOrMore | CHECK_RENEWAL. State that the reported interval makes checking annual renewal sensible. No “expired” verdict. |
| 7 | cardEver=yes and lastAction=underYear | CHECK_RECORD. Show recent action as self-reported and offer official verification. No “active” verdict. |
| 8 | cardEver=yes and lastAction=unsure | CHECK_WITH_BOARD. Prompt checking the renewal receipt. Never infer expiry from an issue year. |

For cases 4–8 complete the relevant document group. If a chosen answer invalidates a dependent field, clear it and ask only newly required questions. Never retain dates after switching cardEver to no. When earlier edits terminate the journey, discard later answers. For early scope/age exits use an empty documents array. Treat workRoute=other/unsure as grounds for general proof guidance and referral, never a claim about an issuer.

**Document action priority** • Preserve the main reminder. Show self-reported “yes” under **पास है**, “no” under **जुटाना है**, “unsure” under **पुष्टि करें**. Work proof missing triggers the route-specific action for cases 5–7. Otherwise prioritise unresolved Board questions, then missing preparation items, then the appropriate official registration or renewal instructions. Show the document list as a preparation aid. Link current Board procedures so users can confirm the complete list. Use reviewed sentence templates and source IDs for every reason. The user's own answers should be labelled separately from published requirements.

### Concrete input for the filmed scenario

~~~json
{
  "answers": {
    "delhi": "yes",
    "ageBand": "18to59",
    "workRoute": "employer",
    "days90": "yes",
    "cardEver": "yes",
    "lastAction": "yearOrMore",
    "docs": { "age": "yes", "address": "yes", "work": "unsure" }
  }
}
~~~

Expected result is CHECK_RENEWAL with RENEW and HELP links and a work-proof row marked unknown. Edit only docs.work to no. The reminder remains CHECK_RENEWAL, age and address stay available, work evidence moves to missing, and the next action names the contractor and Board. An undo restores the exact original card. The example is test data. Never prefill the normal flow.

## 8. API and voice implementation

### Contract

Use HTTPS outside localhost. Return JSON, UTF-8 and Cache-Control no-store. Use the same validators in dev and in Lambda. Use a short request ID for tracing. Reject extra fields and overlong values. All speech routes are bounded to approved questions or options.

| Endpoint | Request | Response |
|---|---|---|
| GET /api/health | No body | mode, speechInputAvailable, speechOutputAvailable and rulesVersion. Report only known capabilities. |
| POST /api/evaluate | The JSON in section 7 | A Card, or a typed incomplete result with nextStep. No AWS AI call. |
| POST /api/recognize | field, pcmBase64, sampleRateHz=16000, language=hi-IN | A single allowed candidate value with displayHi and requiresConfirmation=true, or kind=retry. No raw transcript. |
| POST /api/speak | One of the three approved variants below | audioBase64, mimeType=audio/mpeg, provider=polly. Use a blob URL for playback. |

- For `speak`, accept `{kind:"question", field}`, `{kind:"confirmation", field, value}` or `{kind:"result", answers}`. For result, re-evaluate on the server. Render short allowlisted templates only. Reject arbitrary text. No public general-purpose speech proxy.
- Register health and evaluation on the same Lambda if desired. Voice handlers must have separate IAM permissions. Map malformed payload to 400, oversize to 413, throttling to 429, provider unavailable to 503. For network loss, evaluation can use the same rules locally. Label local evaluation. Disable unavailable cloud features. If the server rejects an answer or rules versions differ, resolve the mismatch rather than silently overriding it with a local result.
- Update the result with the confirmed state only. Use AbortController, an incrementing revision and stale response checks. Ignore duplicate taps. A correction cancels pending speech so a previous result cannot be spoken over the new one.

### Capture → recognition → confirmation

1. Ask consent, request getUserMedia from a user gesture and show a visible recording state immediately on success. Provide start/stop by tap and keyboard. Auto-stop after **5 seconds**. Never open a microphone in the background. Explain what went wrong if unavailable.
2. With AudioWorklet capture real mono samples. Use the actual AudioContext sample rate. Downmix, resample via OfflineAudioContext or a tested equivalent to 16 kHz, clamp and encode raw signed little-endian 16-bit PCM. No WAV header, webm or compressed blobs passed as PCM. Validate decoded length, even byte count and duration. Five seconds equals 160,000 raw bytes. Reject silence/very short clips and fall back to buttons.
3. Send one short clip after stop. The Lambda processes it through Amazon Transcribe Streaming with `@aws-sdk/client-transcribe-streaming`, `LanguageCode: "hi-IN"`, `MediaEncoding: "pcm"`, `MediaSampleRateHertz: 16000`. Use an async iterable of AudioEvent.AudioChunk, approximately 3,200 bytes per 100 ms paced close to real time. Read only final results and avoid duplicate segments. This is push-to-talk with server-side streaming. Do not claim real-time partial words in the browser.
4. Normalise Unicode, Devanagari digits, common Hindi number words, whitespace and known Hinglish variants. Parse only the current field. Detect uncertainty and negation before positive keywords. Reject contradictions and low-confidence matches. For example, “पता नहीं” maps to unsure, “नहीं है” maps to no, “नब्बे” means 90, “नवासी” means 89, “नब्बे से कम” means below threshold. A bare “2023 में बना था” triggers a renewal follow-up. Never guess a potentially ambiguous year or answer from other fields. Discard unsupported long numeric strings and do not read them back.
5. Show the normalised choice, allow replay, wait for confirmation, then advance. If the mic is denied, audio format fails, a request takes too long or the recogniser is uncertain, preserve previous answers and show the same touch choices immediately. Set an application timeout around 12 seconds after recording, with a visible cancel action. Avoid automatic retry storms.
6. Stop mic tracks and audio nodes, release clip buffers, drop transcript references and revoke playback URLs on completion, reset and unmount. Request bodies, names, audio, transcripts and identity numbers must never enter logs, URLs, analytics or persistent browser storage. Explain that AWS processes voice. Do not promise anything about AWS provider retention beyond what you can substantiate.

### Read-aloud

Use `@aws-sdk/client-polly` with SynthesizeSpeechCommand, voice Kajal, engine neural, hi-IN, MP3 and plain approved Hindi text. Test in ap-south-1 first, with a short sentence. Only switch region after reviewing data handling and availability. Synthesize short prompts and the specific next step. If autoplay is blocked, provide **सुनें**. Offer replay, mute and stop. Phone test with the actual speaker. On Polly failure keep text/touch usable. Optional browser speech synthesis must be clearly labelled if used. Never present browser audio as Polly.

### AWS reference links

- [Transcribe languages](https://docs.aws.amazon.com/transcribe/latest/dg/supported-languages.html) and [audio formats and pacing](https://docs.aws.amazon.com/transcribe/latest/dg/streaming.html)
- [AWS SDK v3 streaming command](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/transcribe-streaming/command/StartStreamTranscriptionCommand/)
- [Polly voices](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html) and [neural region availability](https://docs.aws.amazon.com/polly/latest/dg/neural-voices.html)
- [SAM local HTTP API](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-cli-command-reference-sam-local-start-api.html)

## 9. AWS packaging and deployment

Create a working SAM template, config example, smoke events and a short runbook for the team. Suggested region is Mumbai, subject to actual access. Do not put cloud provisioning on the critical path.

1. Verify AWS CLI, SAM CLI, Docker and the active account locally. Use an appropriate temporary AWS profile. Never ask a user to paste credentials into chat or the repo. Keep .env, build products, private recordings, local captures and deployment secrets out of git.
2. Provision an HTTP API with the routes above and Node.js 22 Lambda functions. Start with 512 MB and 20 s timeout for speech, shorter for deterministic evaluation. Parameterise the allowed frontend origin. Handle OPTIONS through API Gateway. Add route throttling, tight payload validation, concurrency and spending controls appropriate to the account. CORS alone cannot protect a paid endpoint.
3. For judging, prefer a local live run or protected deployment for paid speech. If deploying public evaluation, keep speech endpoints protected with a temporary server-validated demo access code entered separately, stored only in memory, with a low attempt rate and no secret in the bundle or video. Use a managed secret or equivalent server-side configuration. A public visitor can still try touch mode. Do not add a worker account system. Disable paid endpoints after the demo if needed. A budget alert alone does not cap spend.
4. Grant the recognition function only `transcribe:StartStreamTranscription` in addition to required logging, and the speech function only `polly:SynthesizeSpeech` plus logging. Keep evaluation free of speech permissions. No S3, DynamoDB, Bedrock or administrative policy. Structured logs contain request ID, route, duration and coarse success/failure only. Redact exception content. Use short log retention.
5. Build locally and validate before any deployment. Make the commands below match generated paths. Docker is needed for local Lambda emulation. Use one terminal for SAM and another for web. Route Vite's /api proxy to localhost:3000 when running SAM.
6. On authorised cloud deployment, return the API base URL and update Amplify's VITE_API_BASE. Set build root to repo root, run npm ci and the web build, publish web/dist, then restrict backend CORS to the actual HTTPS origin. Use a single-page rewrite for client routes if needed. Do not publicly expose test fixtures or secrets. Test on a real phone over HTTPS. A LAN HTTP address may not enable microphone access.
7. Capture one sanitised request ID and timing from the real backend. If working only in SAM, show a real local invocation with “AWS SAM local” on screen. A plain Node server without SAM or another qualifying AWS component does not prove an AWS integration. Document precisely which services ran.

~~~bash
# From repo root after the IDE agent has implemented the scripts
npm ci
npm run typecheck
npm run test
npm run build
sam validate --lint
sam build
sam local invoke EvaluateFunction --event events/evaluate.json
sam local start-api --port 3000
~~~

Create `events/evaluate.json` as a real HTTP API v2 Lambda event with JSON-string body, method, path and required requestContext fields. Use the logical ID EvaluateFunction. Default local speech off. If SAM does not work on this computer, preserve the Node local path and state the AWS blocker. Provide a team-run cloud command such as `sam deploy --guided --region ap-south-1` only after account, stack, spend and publication choices are reviewed. Include teardown instructions for the specific team-owned demo resources and a warning to preserve judging access until appropriate.

## 10. Acceptance tests and evidence

Write tests alongside features. Verify semantics, Hindi text, accessible names and real behaviour. Keep test dates fixed. Use fixtures only in tests or an explicitly labelled demonstration. Do not display invented metrics.

| ID | Input or fault | Expected result |
|---|---|---|
| A01 | Delhi, 18, 90 days, no previous card | PREPARE_REGISTRATION, no renewal prompt |
| A02 | Age 17 or 60 | Referral with the correct age explanation, no blanket denial of other benefits |
| A03 | Age 59, 89 days vs 90 days, new applicant | Board check vs basic registration preparation |
| A04 | 2023 issue only, renewal unknown | Ask about later renewal and keep uncertainty if unknown |
| A05 | 2023 issue followed by recent confirmed renewal | CHECK_RECORD, no expiry claim |
| A06 | Section 7 example then work evidence missing | CHECK_RENEWAL stable, one proof row and action updated, undo restores both |
| A07 | Labour chowk worker missing proof | Appropriate union/Board guidance, no universal contractor requirement |
| A08 | Unknown days or prior card | CHECK_WITH_BOARD, specific missing fact explained |
| A09 | No Delhi construction work | OUT_OF_SCOPE with a useful next step |
| A10 | No former card with a stale lastAction | UI clears it during edit. Invalid API payload rejected |
| A11 | Missing required answers, unknown enum, extra field, invalid or oversize PCM | Safe next question or 400/413, no fabricated answer |
| A12 | “पता नहीं”, “नहीं है”, “हाँ”, “नब्बे से कम”, contradictory words | Correct field-specific choice or request for clarification |
| A13 | Mic denied, muted phone, Polly or Transcribe failure | Finish by tap without losing progress, no claims of live speech |
| A14 | Edit while a request is pending, reset, then old response arrives | No stale audio, result or answer leaks into the new session |
| A15 | Before, during and after the winter dates | Correct dated context, no permanent “today” banner or automatic wage loss |
| A16 | Wrong source ID or missing URL | Test fails, claim withheld, no guessed link |
| A17 | Unauthorised or arbitrary synthesis request on cloud deployment | Paid service not called |
| A18 | Fresh install and production build | App starts, first screen works, keyboard and touch paths complete |

**Evidence to record** • Vitest report, two Playwright journeys including the correction and mic denial, phone and desktop screenshots, any live AWS smoke result, actual failure modes and dates in docs/TEST_RESULTS.md. Inspect screenshots for visual defects before delivery. If time permits, run 20 consenting team-recorded short responses and two independent usability trials. Report numerator, denominator, device, time and errors only if measured. No test data from real workers is required. Remove sample audio after testing.

## 11. Recording and submission

**Opening line**  
“When construction pauses in Delhi's winter, a worker may still need to prepare for a welfare-board visit. What happens if he remembers getting his card in 2023 but can't remember the last renewal?”

| Time | Real footage to capture |
|---|---|
| 0:00–0:15 | Dated winter context, one credited photo or team shot, direct source link in writeup. |
| 0:15–0:30 | Introduce an illustrative worker played by a teammate. Show the Hindi start button and no-ID guidance. |
| 0:30–1:15 | Actual short questions, one voice answer, confirmation, card-year follow-up and first result. Subtitle in English. Disclose any edits or shortened wait. |
| 1:15–1:45 | Change proof from unknown to missing by voice if live. Show the one changed row, stable renewal reminder, reason and audible action. |
| 1:45–2:05 | Show the source drawer, correction or tap fallback, and volunteer reset. |
| 2:05–2:30 | Show a real matching request, AWS trace or labelled local SAM run, and engine tests. Only name the AWS services actually used. |
| 2:30–2:45 | State limitations and a measured result if available. Close on the actionable checklist. |

**Repo and handoff**

- [ ] README explains user, seasonal context, exact run commands, architecture, AWS roles, local vs deployed modes, source dates, troubleshooting and limitations.
- [ ] BUILD_STATUS.md reflects what was run, what failed and the next command. docs/DEMO.md includes the example and subtitles. docs/SUBMISSION.md contains a concise, truthful writeup with a disclosure of the AI tools actually used and asset credits.
- [ ] Fresh event-period work, truthful git history, no secrets, private samples or unlicensed assets. Public repo and signed-out YouTube access tested by the team. No automatic publishing.
- [ ] Show real AWS functionality in the video. Check audio, captions, phone legibility, final runtime under 3:00 and public/unlisted visibility. Confirm every teammate's check-in and verification status. Submit once via the official form before the displayed cutoff. Retain the receipt.
- [ ] Recheck [Winter Hacks overview](https://www.wemakedevs.org/aws/winter), [tour rules](https://www.wemakedevs.org/aws/rules) and current Board instructions before finalising claims.

### Definition of done

A new user can open Chalu, complete the appropriate Hindi flow, receive a sourced preparation card, correct an answer without starting over, and clear the session. A voice-enabled build demonstrates actual speech in and out. If a service is unavailable, name the missing capability clearly in the README, UI and final handoff. The local touch route alone is an intermediate milestone. The team must see the exact evidence of working AWS use before calling the hackathon package complete.
