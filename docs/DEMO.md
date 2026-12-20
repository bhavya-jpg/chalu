# Demo script · 2 minutes 19 seconds

**Hosted review file** `captures/chalu-aws-demo.mp4` with [English captions](PRODUCTION_DEMO.srt). Keep one set of captions on screen. The recording uses fictional synthetic answers and real Sarvam recognition and Simran audio. Playwright captured the browser. The actual response MP3s and synthetic inputs were mixed into the silent screen capture at their observed playback and recording times. The demo mutes two prompts partway through to show touch controls. The browser ran the deployed Amplify site. The request summary at the end uses the actual HTTP responses captured during this run. The masked field keeps the private code out of view.

| Time | What to show and say |
| --- | --- |
| 0:00–0:11 | “A Delhi construction worker remembers getting a labour card in 2023. When did he last renew it?” Show the winter context and the no-ID notice. Explain that the 42 calendar dates cannot establish lost wages. |
| 0:11–0:24 | Choose **बोलकर शुरू करें**. Explain that the fictional answers are synthetic. Show consent, then let Simran ask about construction work in Delhi. Keep any demo code outside the recording. |
| 0:24–0:35 | Tap the microphone and answer “हाँ, मैंने दिल्ली में काम किया है।” Show the interpreted choice and **सही है**. Demonstrate mute. |
| 0:35–0:51 | Use touch for **18 से 59**, **ठेकेदार या कंपनी के साथ**, 90 days **हाँ**, prior membership **हाँ**. Explain that the route determines whom to ask for proof. |
| 0:51–1:02 | Say “दो हज़ार तेईस में बना था।” Show the follow-up. The issue year cannot establish renewal. The fictional worker confirms **एक साल या ज़्यादा**. |
| 1:02–1:19 | Select **मेरे पास है** for age and address, then **पता नहीं** for work. Show **रिन्यूअल की तारीख जाँचें**. Explain that Chalu cannot access Board records. |
| 1:19–1:52 | Unmute and tap **काम का प्रमाण**. Say “ठेकेदार का सर्टिफिकेट नहीं है।” Wait for Simran’s read-back. Confirm. Show the changed action, two unchanged proofs and unchanged renewal reminder. |
| 1:52–2:05 | Tap **वापस करें**, open **यह क्यों बताया?** and show the Board links and disclaimer. Tap **नई जाँच** for a shared phone. |
| 2:05–2:19 | Show the two real request IDs and the actual execution mode. “Amplify served the app. API Gateway routed both checks to Lambda. The worker leaves with a checklist and a next step.” |

For another recording use fresh request IDs from that run. Keep request bodies, identifiers, account details and secrets off screen. For a human recording obtain consent and use fictional answers. Check audio, subtitles, duration and signed-out visibility before submission.

The earlier local voice recording `captures/chalu-voice.mp4` has separate [local subtitles](VOICE_DEMO.srt) and shows SAM in Docker. The older `captures/chalu-review.mp4` and [DEMO.srt](DEMO.srt) show a silent touch-only walkthrough. Reproduce that earlier format with a built site, SAM on port 3001, Playwright Chromium, FFmpeg and `node scripts/record-demo.mjs`. That script does not generate the new voice recording.
