# Tempo · Open-source GitHub repos

*Draft 16 Dec 2026. Found with `fr repos`. Stars and last push are as reported by `fr repos --check` or the search listing on 16 Dec 2026.*

**Flags:**
- **DEAD** = no push in over 2 years.
- **quiet** = no push in over 6 months.
- **no-clear-license** = check before reusing code.

**"Tempo could run"** means it can run on the shared box or be opened in a browser without an account. Nothing was installed.

---

## Top picks Tempo could run

1. **DavideWiest/LetoReader**: free, self-hostable speed reader with RSVP chunking, pacing and highlighting. Active.
2. **sami-29/speeedy**: local-first RSVP reader for PDFs and EPUBs. Active.
3. **ankitects/anki**: the spaced-repetition engine behind the best-evidenced memory method.

---

## A. RSVP and speed readers

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [DavideWiest/LetoReader](https://github.com/DavideWiest/LetoReader) | 320 | 2026-11-16 | Free self-hostable speed reader. RSVP chunking, pacing, highlighting. Local storage only. | ✅ Yes, in a browser |
| [sami-29/speeedy](https://github.com/sami-29/speeedy) | 70 | 2026-12-16 | RSVP reader for PDFs and EPUBs. Fixed focal point. OpenDyslexic support. | ✅ Yes |
| [karpushchenko/fastreader.koplugin](https://github.com/karpushchenko/fastreader.koplugin) | 52 | 2026-12-02 | RSVP plugin for KOReader e-readers. | 🟡 Only on a KOReader device |
| [daniel-pimenta-cc/ledor](https://github.com/daniel-pimenta-cc/ledor) | 20 | 2026-11-05 | RSVP with highlighted letter, e-reader, scroll and text-to-speech modes. EPUB and web articles. | 🟡 Needs a Flutter build |
| [abdeen-labs/rapid-serial-visual-presentation](https://github.com/abdeen-labs/rapid-serial-visual-presentation) (Strobe) | 16 | 2026-12-16 | Free RSVP app for iPhone, iPad and Mac. | 🟡 Apple devices only |
| [snowfluke/rsvp-speed-reader](https://github.com/snowfluke/rsvp-speed-reader) | 21 | 2026-11-08 | Generates RSVP speed-reading exercise text. | ✅ Yes |
| [inattendu/dashreader](https://github.com/inattendu/dashreader) | 16 | 2026-07-28 | RSVP speed-reading plugin. | 🟡 Depends on host app |
| [pasky/speedread](https://github.com/pasky/speedread) | 1.3k | 2024-06-11 · DEAD | Terminal Spritz-alike in Perl. Popular, but unmaintained. | ✅ Yes (terminal), if Perl is present |
| [davidhampgonsalves/rsvp-bookmarklet](https://github.com/davidhampgonsalves/rsvp-bookmarklet) | 22 | 2015-05-30 · DEAD | Bookmarklet that RSVP-reads a web page. | 🟡 Old |

## B. Bionic / fixation-style readers

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [crisanlucid/primusread](https://github.com/crisanlucid/primusread) | 541 | 2026-05-13 · quiet | Open-source fixation-point (bionic-style) reader. Imports TXT, PDF, DOCX, EPUB. | ✅ Yes, in a browser |
| [Gumball12/text-vide](https://github.com/Gumball12/text-vide) | 288 | 2026-10-12 | JavaScript library that applies bionic-style bolding. | ✅ Yes, as a library |

⚠️ Evidence note: a 2024 study found no significant benefit from Bionic Reading. These are fine to demo, not to rely on.

## C. Reading-speed tests

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [sandipan-x/readpulse](https://github.com/sandipan-x/readpulse) | 0 | 2026-10-24 · no-clear-license | Reading-speed test with graded passages and a comprehension-discounted score. | 🟡 Maybe. Unproven, no licence |
| [music4740-sys/moojung-wpm](https://github.com/music4740-sys/moojung-wpm) | 0 | 2026-12-07 · no-clear-license | WPM test with comprehension check, English and Korean. | 🟡 Maybe |

No well-starred open-source reading-speed test turned up. Better to use Tempo's own protocol in `drills.md`, or the web tests in `apps-and-tools.md`.

## D. Spaced repetition and Anki add-ons

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [ankitects/anki](https://github.com/ankitects/anki) | 33.5k | 2026-12-16 | Spaced-repetition flashcards. | ✅ Yes (desktop app) |
| [open-spaced-repetition/fsrs4anki](https://github.com/open-spaced-repetition/fsrs4anki) | 4.2k | 2026-08-14 | Research-based scheduler. FSRS is now built into Anki, so this is mainly for reference. | 🟡 Reference |
| [open-spaced-repetition/py-fsrs](https://github.com/open-spaced-repetition/py-fsrs) | 549 | 2026-11-29 | Python library for FSRS scheduling. Could power Tempo's day 1/3/7/21 reviews. | ✅ Yes |
| [st3v3nmw/obsidian-spaced-repetition](https://github.com/st3v3nmw/obsidian-spaced-repetition) | 2.6k | 2026-12-05 | Review flashcards and whole notes inside Obsidian. | 🟡 Needs Obsidian |
| [open-spaced-repetition/fsrs4anki-helper](https://github.com/open-spaced-repetition/fsrs4anki-helper) | 328 | 2026-12-02 | Anki add-on: postpone, advance, load balance. | 🟡 Needs Anki |
| [eudoxia0/hashcards](https://github.com/eudoxia0/hashcards) | 1.2k | 2026-12-14 | Plain-text spaced repetition. | ✅ Yes |
| [ankimcp/anki-mcp-server](https://github.com/ankimcp/anki-mcp-server) | 614 | 2026-11-29 | Lets AI assistants work with Anki. | 🟡 Needs Anki running |
| [glutanimate/review-heatmap](https://github.com/glutanimate/review-heatmap) | 1.3k | 2022-08-04 · DEAD | Anki review heatmap. | ❌ Outdated |
| [jdlorimer/incremental-reading](https://github.com/jdlorimer/incremental-reading) | 229 | 2022-10-09 · DEAD | Incremental reading in Anki. | ❌ Outdated |

## E. Memory palace and mnemonics

Most "memory palace" repos on GitHub are **AI-agent memory systems**, not human memory training. For example, codesstar/loci (512★) describes itself as a "Memory Palace for AI". They aren't useful for Tempo's memory-palace topic.

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [vidanov/number-magic-translate](https://github.com/vidanov/number-magic-translate) | 0 | 2026-11-21 | Converts numbers into memorable words (Major System style). | 🟡 Toy |
| [DOsinga/memory_app](https://github.com/DOsinga/memory_app) | 0 | 2026-11-07 · no-clear-license | Flutter app for practising the Major System. | ❌ Not worth it |

No strong open-source human memory-palace trainer was found. Use the videos and guides listed in `videos-and-creators.md`.

## F. Eye-tracking reading research code and data

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [lacclab/OneStop-Eye-Movements](https://github.com/lacclab/OneStop-Eye-Movements) | 21 | 2026-10-20 · no-clear-license | Eye-tracking data from 360 participants under different reading regimes. Could show how eye movements change when people skim vs read. | 🟡 Needs Python analysis |
| [DiLi-Lab/PoTeC](https://github.com/DiLi-Lab/PoTeC) | 16 | 2026-10-30 · no-clear-license | Potsdam Textbook Corpus: eye movements while reading textbook texts. | 🟡 Research |
| [sascha2schroeder/popEye](https://github.com/sascha2schroeder/popEye) | 25 | 2026-10-25 · no-clear-license | R package for analysing reading eye-tracking data. | 🟡 Needs R |
| [nalmadi/fix8](https://github.com/nalmadi/fix8) | 18 | 2026-08-29 | GUI tool for eye-tracking data in reading tasks. | 🟡 Research |

## G. E-book readers (reading more, which does help)

| Repo | Stars | Last push | What it's good for | Tempo could run? |
|---|---|---|---|---|
| [Acclorite/book-story](https://github.com/Acclorite/book-story) | 1.5k | 2026-11-05 | Free, ad-free Android e-book reader. | 🟡 Android |
| [edrlab/thorium-web](https://github.com/edrlab/thorium-web) | 115 | 2026-12-16 | Open-source web reader for ebooks and audiobooks. | ✅ Yes, in a browser |
