# Constituent Power

A local class presentation and study library for constituent power under the 1987 Philippine Constitution. The default deck follows the research packet’s 25-slide short path. The full deck follows syllabus order and contains 102 slides. Research is dated 2026-11-25.

## Run

From the enclosing workspace, run these commands.

```sh
cd website
npm ci
npm run dev
```

Open the local URL Vite prints. To serve the production build, run `npm run build` and then `npm run preview`. The build writes `dist/`, which any static web server can serve. The site and PowerPoint generation run locally and need no account or server API. Links to authorities open those external sites.

## Present and study

Use the header switch to move between Presentation and Study. In Presentation, choose Short or Full. Use ←/→, Space, or Page Up/Page Down to move through the deck. On a quote slide, the first forward step highlights the excerpt. O opens the slide overview, P toggles the presenter notes and timer, L toggles the spotlight, F toggles fullscreen, and B blacks out the stage. Escape restores the stage or closes the active dialog. The short path ends with a class quiz. The full deck also has a quiz slide.

In Study, the syllabus outline jumps to chapters. Use the three filters or press Ctrl/Command+K to search. Open a case name or a source citation for its drawer and use Saved to review your notes, bookmarks, and highlights. Select text in a study entry and use its highlighter button, or enter the exact text under Personal notes. Choose Print / PDF to print the current study view, and expand any sections you want printed.

Theme, mode, slide position, study notes, bookmarks, highlights, and flashcard review dates use this browser’s local storage. Moving to a slide outside the short path switches to the full deck. The presenter panel stays in the browser window, so share the stage window only when the panel is closed.

## Export editable PowerPoint

Use Export in either site mode, or run these commands from `website/`.

```sh
npm run export
npm run export -- short
npm run export -- full
npm run export -- both ./exports
```

The CLI writes `exports/constituent-power-short.pptx` and `exports/constituent-power-full.pptx`. Both use native PowerPoint text, shapes and tables, with speaker notes and citation-status footers. The export captures static teaching graphics. Web interactions, notes storage, animation, and quizzes remain in the site. The study view provides the print/PDF handout option.

## Edit and verify content

Edit the research Markdown under `../output/` or the narrative report under `../reports/`. Run `npm run data` and restart the dev server after a source edit, or run `npm run build`. Keep headings, slide IDs and field labels when editing. Intentional additions or removals also require updating the expected counts and navigation in `scripts/build-data.mjs`.

- `scripts/build-data.mjs` parses the packet and checks entry counts, identifiers, required fields and excluded links. It emits two typed-by-import JSON modules under `src/`.
- `src/data.ts` supplies the deck order, legal references, and teaching diagram mappings. Longer key points use the supplied outline takeaway for projection and retain the full key point in study and speaker notes.
- `src/presentation.tsx`, `src/study.tsx`, `src/visuals.tsx`, and `src/practice.tsx` implement the two modes and learning tools.
- `src/pptx.ts` is the shared browser and CLI PowerPoint generator.

Run `npm run typecheck`, `npm run build`, then `npm run verify:pptx` after exporting. The PowerPoint check compares all 94 original slide quote fields to the Markdown, then verifies slide and note counts, intact note quotes, fonts, editable objects, status labels, and shape bounds in both decks. Run `npx playwright install chromium` once to set up browser QA, start the build preview, then run `npm run verify:browser`. To use an existing Chromium binary, set `CHROME_PATH` to its executable. The browser check writes temporary screenshots and test downloads under `/tmp/constituent-qa`, or the directory in `TEST_OUTPUT`.

## Sources and design

Verification language follows the packet. Where the packet listed an excluded URL inside a slide or bibliography entry, the site retains the surrounding source context and marks the link as withheld. The official text of the November 2006 Lambino reconsideration resolution was not retrieved for the packet. The ten-Justice figure is labeled as a secondary report of an opinion tally. The recent-developments caveat is reproduced throughout the site and exports.

The navy, gold, ivory, and crimson are approximations inspired by the Supreme Court of the Philippines’ website and the seal on its [official letterhead](https://sc.judiciary.gov.ph/wp-content/uploads/2026/08/PR-Events-20260815-Oath-taking-JIO.pdf). The scales icon and faint sunburst are project artwork. The official seal was not reproduced. Vite, React, TypeScript, Motion, Fuse.js, Lucide, Fontsource and PptxGenJS are described in [DESIGN.md](DESIGN.md).
