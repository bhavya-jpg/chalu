# Chalu · चालू

A Hindi voice assistant that helps Delhi's construction workers prepare for a labour card visit.

- **Live app:** https://main.d1manq7sst6xy7.amplifyapp.com (choose **बटन से जवाब दें** to use every step with buttons, no code needed)
- **Voice for judges:** open the judge link given in our submission form. It unlocks the voice assistant for that tab, with no code to type
- **Demo video:** ADD YOUTUBE LINK
- **Code:** https://github.com/bhavya-jpg/chalu

## The problem

Delhi has restricted construction from 10 December 2026 to 20 January 2027 to control winter dust. For a worker paid by the day, that is the moment a labour card matters most, and the moment it is hardest to sort out. Many remember the year their card was made but not when it was last renewed. The Delhi board asks for renewal every year, so those are two different answers, and the difference decides what to do next.

## What we built

Chalu asks six short groups of questions in Hindi. The worker speaks or taps. Chalu repeats what it heard, and an answer only counts once the worker confirms it.

If someone says "my card was made in 2023", Chalu does not assume it was renewed then. It asks again.

The result is a **हक़ पर्ची** (Haq Card): what to check, which papers are ready, which are missing, and one next step, with links to the official sources. If one answer changes, only the part that depends on it changes, and it can be undone.

Chalu is not a government service. It cannot see board records or confirm a payment, and it says so. It asks people not to share Aadhaar numbers, bank details or OTPs, and it keeps no database of answers.

## Where AWS fits

| Service | What it does in Chalu |
|---|---|
| AWS Amplify Hosting | Serves the React app over HTTPS |
| Amazon API Gateway | Routes voice and result requests, with throttling and an origin allowlist |
| AWS Lambda | Three Node.js functions in Mumbai: `evaluate` applies the rules, `recognize` handles speech input, `speak` returns spoken Hindi |
| Amazon CloudWatch Logs | Keeps request IDs, timing and success only, for three days. No answers or audio are logged |

Sarvam AI provides Hindi speech recognition (Saaras v4) and the voice (Bulbul v4 Flash). **AI never decides the result.** That comes from fixed, tested rules based on the board's published guidance and the Social Security Code.

The same rules also run in the browser, so a worker whose connection drops after the page loads can still finish with buttons.

## What we checked

- 51 unit tests and 19 browser tests pass, and the browser tests also pass against the live site.
- All 30 voice and result requests from the recorded demo session match successful Lambda log entries.
- Layouts checked from 320 px phones to desktop, with keyboard, 200% zoom, reduced motion and microphone-denied cases.

We have not yet tested with construction workers or on noisy sites. That is the next step.

## AI tools and credits

We used ChatGPT for planning and the first script, OpenAI Codex and Claude Code for code, tests, design and documentation, and Claude Code with Remotion to edit the video. Sarvam AI provides speech in the product.

In the video, the presenter's own recorded Hindi answers were played into the live app's microphone by a scripted browser. The app's responses are real. Waits between questions were shortened, parts of the question screens were sped up, and one misspoken word was removed from the narration.

Photo, music, font and icon credits are in `CREDITS.md`.
