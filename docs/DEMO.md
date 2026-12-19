# Walkthrough and caption guide

The fictional example is never prefilled. Begin at the landing page. The local recording uses touch and English captions. It does not simulate a cloud response. The 2:43.6 local review was recorded with AWS speech off before Sarvam became the default. The current app labels Sarvam AI when configured. Re-record for a voice demonstration. Use this for a team review, then add real speech footage if authorized and available.

1. Open the winter context and distinguish the dated 42-day window from individual missed work. Show the no-ID guidance.
2. Select **बटन से जवाब दें**. Choose **हाँ**, **18 से 59**, **ठेकेदार या कंपनी के साथ**, **हाँ**, **हाँ**. The illustrative worker remembers a card issued in 2023. Ask whether it was renewed afterward. Only after confirming no more recent action choose **एक साल या ज़्यादा**.
3. Select **मेरे पास है**, **मेरे पास है**, **पता नहीं** for age, address and work. The result should read **रिन्यूअल की तारीख जाँचें**. The record is unavailable to Chalu.
4. Tap **काम का प्रमाण** and choose **नहीं है**. Show **जुटाना है**, the contractor action and Board alternative, the unchanged reminder and the two unchanged rows. Tap **वापस करें** to undo.
5. Open **यह क्यों बताया?** and show the Board links and disclaimer. Tap **नई जाँच**. Show the matching sanitized SAM HTTP evidence, labelled AWS SAM local.
6. Once real speech works, use a consenting adult's voice. Start with **बोलकर शुरू करें**, read the consent, keep the access code outside the recording, and tap the mic for each response. Try “2023 में बना था” on recency, clarify the subsequent renewal, then “ठेकेदार का सर्टिफिकेट नहीं है” on the work row. Show the interpreted meaning before **सही है**. Play the result on the actual speaker. Use captions matching the recorded actions and disclose any wait edits.

## Reproduce the captioned local review

Build first, then run the SAM HTTP API on 3001 as in the README. With Playwright Chromium, FFmpeg and ffprobe installed, run `node scripts/record-demo.mjs`. It uses the production web build on temporary port 4173, requires mode sam with speech off, and captures the two evaluation response IDs in a review overlay. It saves a muted MP4 under ignored captures/ with English captions in the picture, and writes [the matching English subtitle file](DEMO.srt). No private data or team access code should be on screen. Keep only one set of captions in the final edit.

## English caption outline for the team voice cut

| Time | Caption |
| --- | --- |
| 0:00–0:15 | When construction pauses in Delhi’s winter, a worker may still need to prepare for a welfare-board visit. What if he remembers 2023 but cannot remember his last renewal? |
| 0:15–0:30 | This example is fictional. Chalu asks for no ID, bank details or uploads. |
| 0:30–0:55 | He worked in Delhi, is 18–59, works with a contractor and reports at least 90 days of construction work. |
| 0:55–1:15 | The issue year alone cannot establish renewal. He confirms it has been at least a year. |
| 1:15–1:45 | He lacks the work certificate. Ask the contractor and check alternatives with the Board. His renewal reminder is unchanged. |
| 1:45–2:05 | Undo the correction, open the official sources and reset for the next worker. |
| 2:05–2:30 | Show the actual request ID and execution mode. Name live services only when verified. |
| 2:30–2:45 | Chalu guides preparation. It cannot verify membership, payment or assistance. |

Check the final runtime, legibility, sound and subtitle timing. Keep the final cut below three minutes.

