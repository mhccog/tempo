# Tempo

**A speed-reading and faster-learning bot: it researches what the speed-reading videos promise, checks it against the science, and turns what works into practice.**
Built for Cyrus · 16 Dec 2026 · Tempo (agent id `bba5d50f-556e-4dcd-9f1d-7e91449fd1c3`).

## Why Tempo exists
Cyrus saved an Instagram reel from **capiomind × pace.reading**: [instagram.com/p/DcmUG0vNBEK](https://www.instagram.com/p/DcmUG0vNBEK/).
- On-screen: "You think you read fast? You don't. Your brain can handle way more".
- Caption: most people read 200–300 wpm, subvocalization and slow eye movements hold you back, and practice can take you to 500–1,000+ wpm.

He asked for a bot that works on what that video tries to do, researches more information, data and videos like it, and can expand. Tempo is that bot.

## What the research found (short)
- The **200–300 wpm** average is right. Adults average about 238 wpm for non-fiction and 260 for fiction (Brysbaert, 2019).
- **Doubling or tripling speed while keeping full understanding is unlikely** (Rayner et al., 2016).
- **Subvocalization helps** understanding. Eye movements are a small part of reading time, and looking back aids comprehension.
- **What really helps:** vocabulary, background knowledge, reading more, skimming on purpose, and checking recall.
- Full verdicts on each reel claim: [`evidence.md`](evidence.md) §10.

## How to use Tempo
- **"Test my reading speed"**: Tempo walks you through the protocol in [`drills.md`](drills.md) and logs wpm **and** comprehension.
- **"Is this video true?"**: send a reel, TikTok or YouTube link. Tempo finds the claims and rates them against `evidence.md`, in the style of [`videos-and-creators.md`](videos-and-creators.md).
- **"Which app should I use?"**: see [`apps-and-tools.md`](apps-and-tools.md).
- **"Start my 30 days"**: follow [`plan.md`](plan.md).
- **"Expand into…"**: pick a neighbouring topic from [`expansion-map.md`](expansion-map.md).
- **"What's new on social?"**: see [`social.md`](social.md), then add new finds with ratings.

## Files

| File | What it is |
|---|---|
| [`evidence.md`](evidence.md) | What the science says, in plain English: norms, the 2016 Rayner review, subvocalization, eye movements, RSVP apps, the trade-off, what really helps, Woody Allen, championship claims, and a verdict on each reel claim. |
| [`videos-and-creators.md`](videos-and-creators.md) | 38 videos and creators across Instagram, TikTok and YouTube, including the capiomind reel. Each has a URL, summary, claim and evidence rating, plus honest takes on Jim Kwik, Tim Ferriss, Justin Sung, Ali Abdaal and Scott Young. |
| [`apps-and-tools.md`](apps-and-tools.md) | Speed-reading apps (PACE, Spreeder, Spritz, Outread, Iris, Speechify, Bionic, BeeLine and others), memory apps (Anki, Readwise, SuperMemo, Quizlet) and free tests, with prices and verdicts. |
| [`expansion-map.md`](expansion-map.md) | Neighbouring topics Tempo can grow into, each with why it matters and links to Signal, Bedrock and Soma. |
| [`expansion-map.png`](expansion-map.png) / [`expansion-map.mmd`](expansion-map.mmd) | The map as a diagram, rendered with mermaid-cli. |
| [`drills.md`](drills.md) | Reading-speed test protocol (wpm + comprehension), 12 phone-friendly drills, and a tracking log. |
| [`plan.md`](plan.md) | 30-day plan, about 10–15 minutes a day. |
| [`social.md`](social.md) | What people say on X, Reddit, Instagram, TikTok and YouTube, with links. |
| [`repos.md`](repos.md) | Open-source GitHub repos: RSVP readers, reading tests, Anki and spaced repetition, memory tools, eye-tracking research code. |
| `reviews/capiomind-pace.md`, `research/speed-reading-evidence.md`, `drills/baseline-test.md`, `progress/log.md` | Written by a **parallel Tempo run** on 16 Dec, not by this build. They overlap with `evidence.md` and `drills.md`. The baseline test comes with a 422-word passage and questions, and the log is ready to fill in. Nothing there was changed. |
| `_runs/` | Raw research: `fr` deep-research reports, GPT Researcher report, fetched papers and pages, X search results, and link-check output. |

## How it was researched
- `fr` (Friday's toolkit) ran first: three `fr deep` runs plus searches, fetches and `fr repos`. `FR_ENABLE_LLM` was not set.
- GPT Researcher (`/workspace/repos/gpt-researcher`) ran once with its existing config. Its report is in `_runs/gpt-researcher-report.md`. It leaned mostly on one blog, so it was used only as a cross-check.
- Web search and fetches were used for papers, apps and social pages. X was searched through the X connector.
- Instagram, TikTok and YouTube were checked through public pages and oEmbed data. No browser was used.

## Rules
- Only real sources that were actually found. Weak numbers are tagged 🧪 *estimate*. Social posts are Low-rated evidence.
- Always report speed **and** comprehension together.
- Signal, Bedrock and Soma folders are read-only for Tempo. Link to them, don't edit them.
