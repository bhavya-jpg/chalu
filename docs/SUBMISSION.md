# Chalu · चालू

[Try Chalu on AWS Amplify](https://main.d1manq7sst6xy7.amplifyapp.com) · Choose **बटन से जवाब दें** for code-free touch access.

When construction pauses in Delhi, a worker may remember the year a labour card was issued but have no renewal receipt at hand. Chalu helps them prepare for a welfare board visit on a shared phone.

Six Hindi question groups produce an unofficial हक़ पर्ची. A worker can speak, confirm what Chalu heard, or use buttons. An issue year triggers a follow-up about renewal. Correcting missing work proof updates the next step while preserving the other answers. Undo restores the previous checklist. Each result links to official guidance. Chalu cannot verify membership, entitlement, payments or applications.

AWS Amplify serves the React app. API Gateway routes requests to three Node.js Lambda functions in Mumbai for evaluation, speech recognition and playback. The browser and evaluation Lambda share deterministic TypeScript rules, so touch evaluation can continue after connection loss once the app has loaded. The production test completed all six groups, a work-proof correction, undo and reset. We matched 37 successful requests to CloudWatch logs.

OpenAI Codex assisted with implementation, tests, SVG artwork, documentation and captions. Sarvam Saaras v4 recognized synthetic Hindi and Hinglish answers. Bulbul v4 Flash used the selected Simran voice. The synthetic inputs came from macOS Lekha. The tests involved no workers. [Credits](../CREDITS.md) and [test evidence](TEST_RESULTS.md) describe the limits.

## Submission checklist

The [Winter Hacks event page](https://www.wemakedevs.org/aws/winter) lists Sunday 20 December 2026 at midnight IST. The [tour rules](https://www.wemakedevs.org/aws/rules) require a public repository, a short writeup and a public or unlisted YouTube video under three minutes. Confirm the actual submission form and cutoff before relying on that time.

- [x] Prepare a local source repository with README, architecture, dependency lock, source links, privacy limits, test evidence and AI disclosure.
- [x] Prepare a 2:19 production voice walkthrough with English captions and fictional data. See [recording notes](DEMO.md).
- [ ] Confirm team registration, check-in, mandatory student verification, applicable AWS requirements and the live submission form.
- [x] Verify the live Amplify URL, real API responses, correction and matching Lambda log IDs on production HTTPS.
- [ ] Test with a consenting person on a physical phone. Check microphone prompts, noisy speech, speaker volume, denial recovery and reset.
- [ ] Check current Board instructions and later orders. Listen to the entire final recording on a phone and confirm captions are legible.
- [x] Published the [GitHub repository](https://github.com/bhavya-jpg/chalu) with team authorization.
- [ ] Upload the selected video to YouTube and verify both URLs while signed out. Keep private captures and credentials out of source control.
- [ ] Enter the verified links and writeup, submit once for the team and save the receipt. No submission has been made.
