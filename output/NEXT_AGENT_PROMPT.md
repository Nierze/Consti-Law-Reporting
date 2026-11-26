# Prompt for the next agent: build the Constituent Power presentation website

Copy everything below the line into a fresh Claude Code session opened in this folder:
`/Users/melchorfilippebulanon/Development/Consti Law Reporting`

---

## Your role

You are a senior creative front-end engineer, motion designer and legal-education UX designer. Build a **beautiful, animated, interactive website** that teaches **Constituent Power under the 1987 Philippine Constitution** to a law-school class, and doubles as a deep study tool for the student presenting it. Quality bar: an award-winning editorial/explainer site (think Pudding, Stripe, Apple keynote polish), not a template slide deck.

## Inputs (already researched, do not redo the research)

All content lives in `output/`. Read **every** file fully before designing anything:

- `output/00_README_for_next_agent.md`: file map, slide schema, suggested flow, animation ideas, **corrections and discrepancies you must preserve**, glossary. Read this first.
- `output/01_outline.md`: master outline, 102 slides in 8 sections, mapped to syllabus items a.i, a.ii, a.iii, a.iv, b, b.i.
- `output/02_content_*.md` (six files): slide-sized blocks with `Key point`, `Plain-language explanation`, `Quote / provision`, `Citation`, `Status`, each with YAML front-matter.
- `output/03_case_digests.md`: 31 case digests (facts, issue, ruling, doctrine, vote, separate opinions).
- `output/04_timeline.md`, `05_comparison_tables.md`, `06_interactive_ideas.md` (quizzes, flashcards, scenarios, diagram specs incl. Mermaid), `07_sources_and_citations.md` (including the **"do not cite" list**).
- Full narrative report: `reports/Constituent power Philippine Constitution.md` (use for depth and cross-checking).
- Raw research notes (only for pin-checking a quote): `research_notes/Constituent power Philippine Constitution/`.

## Hard content rules (non-negotiable; this is legal content)

1. **Never invent, "improve" or paraphrase a verbatim quote.** Keep quotes exactly as in the files, including the noted source typos.
2. **Preserve every verification badge** (VERIFIED-PRIMARY, VERIFIED-QUOTED-IN-DECISION, SECONDARY, UNVERIFIED, SYNTHESIS) and show it visibly in study mode (small badge) and as a footnote chip in presentation mode. Never upgrade an unverified item.
3. **Carry the researched corrections into the UI**, as visible "Common mistake / Watch out" cards. At minimum: (a) Art. XVII §1 has **two** modes, people's initiative is §2; (b) *Lambino* was **8-7** on dismissal and "complete in itself" is *Santiago*'s test, *Lambino*'s rule is the full-text requirement; (c) suffrage is **Art. V**, Art. IV is Citizenship (the class syllabus says "art. IV"; flag it politely); (d) Mendoza's article is a short lecture essay (96 Phil. L.J. 467-474) whose one doctrinal point is joint-sitting/separate-voting; it does not discuss *Lambino* or *Santiago*.
4. **Never cite anything on the "do not cite" list** in `07_sources_and_citations.md` or any Juris PH AI digest.
5. Show an "as of 2026-11-25" stamp on all recent-developments slides and keep the stated caveat that absence of results is not proof of absence.
6. Content lives in a **data layer** (parse the markdown at build time into typed JSON/TS: slides, cases, timeline, tables, quizzes, flashcards, sources). Do not hand-copy text into components. This is what feeds the website *and* the PPTX export, so the two never drift.

## The two modes (one codebase, one toggle that is always visible, state remembered)

### Presentation mode (for the class)
Audience is classmates, projected on a screen. Goal: **instantly understandable from the back of the room.**
- One idea per slide: hero sentence (from `Key point`), a visual, at most ~25 words of supporting text. Big type, high contrast, generous whitespace.
- Use the **"short path" (about 25 slides)** from the README as the default deck, with a toggle to the full 102-slide deck.
- Turn the plain-language explanations into visuals: animated flowcharts, converging streams, vote-seat charts, timelines, before/after toggles, step-by-step reveals.
- Click/arrow/space to advance, per-slide build animations, progress bar by syllabus code, slide overview grid, **presenter view** (speaker notes drawn from the `Plain-language explanation` and quotes, timer, next-slide preview), laser-pointer/spotlight, fullscreen, remote-friendly keys.
- Quote slides: large, elegant, cited; reveal the key phrase with an animated highlight.
- A built-in live **class quiz** moment (from `06_interactive_ideas.md`) near the end.

### Study mode (for the student, not the class)
Audience is one law student preparing for recitation. **Do not slack off on detail here.** Everything in the files must be reachable; nothing may be dropped or summarised away.
- Long-scroll / chaptered reading experience with a sticky outline, syllabus-code navigation, reading progress, and full text of **all 102 slides** (every field: key point, explanation, verbatim quote, citation, status).
- **Full case digests** (all 31) with facts, issue, ruling, doctrine, vote, separate opinions; case names throughout the site open the digest in a side panel or pop-up.
- Interactive vote visualisations (e.g., the 15-seat *Lambino* and *Santiago* benches, toggling 8-7 vs. the "ten Justices on R.A. 6735" tally, with the caution banner), compare-and-contrast tables (amendment vs. revision, initiative vs. referendum vs. plebiscite, recall before/after R.A. 9244, thresholds, article numbering), and the animated timeline.
- **Active-recall tools**: all 35 quiz questions with explanations, all 38 flashcards (flip cards, spaced-repetition-style "got it / again" with progress saved locally), all 10 spot-the-issue scenarios with reveal-the-analysis.
- Full-text **search** (instant, fuzzy), filter by syllabus code / case / status badge, bookmarks, highlights and personal notes saved locally, glossary tooltips on first use of each term, a "sources" drawer on every block, and a printable/PDF-friendly view.
- A "mistakes to avoid" collection page gathering every correction card.

## Visual identity: the Philippine Supreme Court

- Derive the palette from the **Supreme Court of the Philippines' official seal and website** (look at the seal and sc.judiciary.gov.ph): deep judicial **navy/blue**, **gold**, ivory/white, with restrained red used only for emphasis or warnings. Extract real values from the seal artwork; if you cannot, use an approximation (navy ~#0B2A5B, gold ~#C9A227, ivory ~#FAF7EE, crimson accent ~#B3202A) and say in the README that it is approximate.
- Tone: dignified, scholarly, modern; the feel of a courtroom made contemporary. Serif display type (e.g., a refined serif for headings and quotes), clean sans for body, tabular numerals for G.R. numbers and votes. Subtle motifs: scales, columns, the sun and stars, seal watermark, paper/parchment textures, gold hairlines. Do not copy the seal as a logo; use it only as a faint decorative motif, and note that in the README.
- Full **light and dark themes** (dark = navy courtroom, gold accents), tokens defined once, WCAG 2.2 AA contrast, `prefers-reduced-motion` respected (graceful non-animated fallback), keyboard accessible, responsive down to phone width.

## Tech: use the best creative libraries, and justify the picks

Choose the framework yourself (a strong default: **Vite or Next.js + React + TypeScript + Tailwind**; Astro/SvelteKit are fine if you can justify them). Then deliberately use creative libraries where they earn their place; survey what is current and pick, do not default to one animation library. Candidates to evaluate:
- Motion/animation: **GSAP (ScrollTrigger, Flip, SplitText, MotionPath), Motion (Framer Motion), Lenis** smooth scroll, anime.js, Lottie/dotLottie, Rive, Theatre.js, AutoAnimate, View Transitions API.
- Visuals: **D3** (vote benches, timelines), Mermaid/ELK or React Flow (flowcharts), **Three.js / React Three Fiber / OGL / shaders** for a restrained hero (e.g., particle "sovereign people" field converging into streams), p5/tsParticles, Rough Notation (hand-drawn highlights), roughjs/Excalidraw-style diagrams, Floating UI/tippy for tooltips, Vaul/Radix/shadcn for panels and dialogs.
- Utilities: Fuse.js or FlexSearch (search), Zustand/Jotai (state), Dexie/localStorage (notes, SRS), canvas-confetti for quiz wins (sparingly), Howler only if you add subtle UI sound (default off).
- **PPTX export**: use **PptxGenJS** (or equivalent) so the export is generated from the same data layer: real, **editable** PowerPoint slides (native text boxes, real tables and shapes), not screenshots. Match the Supreme Court palette and fonts, include speaker notes, citations in footers, status badges, and charts/diagrams as native shapes or high-res images where native is impractical. Provide two export options: **Short deck (about 25 slides)** and **Full deck (all slides)**, plus an optional "study handout" export. Provide an Export button in the UI and also an npm script for CLI export.

Restraint matters: motion must clarify the law, not decorate it. Every animation should explain a mechanism (a procedure, a vote, a flow, a timeline) or reveal structure. Keep performance high (lazy-load heavy libraries, 60fps, sensible bundle budgets, WebGL optional with a fallback).

## Unique visuals to build (minimum)

1. **Hero: "Sovereignty resides in the people"** splits into four streams (constituent, electoral, initiative and referendum, recall) that later reconverge at COMELEC (per README).
2. **Art. XVII procedure map**: the proposing branches converge on the plebiscite (60-90 days), with the §2 initiative branch visibly stalled at "needs a valid enabling law".
3. ***Lambino* gate flowchart**: a token travels through the full-text gate, then the revision gate (quantitative and qualitative tests).
4. **Justice benches** (15 seats) for *Lambino* and *Santiago* with toggles and the caution banner.
5. **Amendment vs. revision slider/sorter**: the user drags example changes to the correct side, with explanations.
6. **Recall before/after R.A. 9244** toggle (preparatory recall assembly + flat 25% vs. sliding-scale thresholds with floors).
7. **Scroll-driven timeline** across the five eras to 2026-11-25, colored by track, verification badges as outlines.
8. **"Manifestations of popular sovereignty" grid/hierarchy** (clearly labeled as this project's synthesis, per the files).
9. Interactive **initiative vs. referendum vs. plebiscite** explainer with a "which one is this?" game.
10. Case "cards" that flip to reveal facts, issue, ruling, doctrine.
Add more original ideas if they help comprehension.

## Process

1. Read all inputs. Write a short **design brief** in `website/DESIGN.md` (palette values, type, motion principles, library choices with one-line justification each, the component list, the data-schema).
2. Scaffold the project in `website/` (inside this folder). Build the **parser/data layer first**, with a validation script that fails the build if any slide, case, quiz item or source is dropped or any badge is missing, and a count report (expect 102 slides, 31 cases, 35 quiz questions, 38 flashcards, 10 scenarios, 10 diagrams).
3. Build both modes, then the PPTX export, then polish motion and accessibility.
4. **Verify like a skeptic**: run the build and type-check; run the app and look at it in a real browser at desktop and phone width (use the browser tools if available) in both modes and both themes; click through the full short deck; run the export and open/inspect the .pptx (slide count, editable text, notes, fonts, no overflow); run an accessibility pass (contrast, keyboard, reduced motion) and a Lighthouse pass; spot-check at least 10 quotes and all four mandatory corrections against `output/`. Fix what you find. Do not report success on anything you did not actually run.
5. Finish with `website/README.md`: how to run, build, export, project structure, how to edit content (edit the markdown in `output/`, rebuild), the library list, known limitations, and the palette approximation note if any.

## Deliverable

A working site in `website/` (dev server and static build), a working PPTX export (short and full), `website/DESIGN.md`, `website/README.md`, and a final summary that states exactly what you built, what you verified and how, and anything you could not verify. Do not ask me questions unless something blocks you; make sensible decisions and note them in `DESIGN.md`.
