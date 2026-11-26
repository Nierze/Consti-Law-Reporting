# Design brief

This is an editorial legal explainer for two audiences. The classroom sees large, measured typography and a single mechanism per frame. The presenter studies in a denser reading room with a sticky syllabus, searchable authorities and practice tools. The design references a court record and an editorial atlas. Motion traces legal relationships and changes of state.

## Visual system

- Judicial navy `#0B2A5B`, field navy `#101E32`, gold `#C9A227`, ivory `#FAF7EE`, and crimson `#B3202A`. These are approximations inspired by the Philippine Supreme Court website and its official letterhead seal. The project draws its own faint sunburst and uses scales as a navigation mark. It uses no official seal artwork.
- Source Serif 4 and Inter are self-hosted, with Georgia and Arial as fallbacks. PowerPoint uses Georgia and Arial for portable editing. Figures use tabular numerals.
- Presentation uses a split opening with a convergence diagram, changing procedural views, a large quote treatment, and a persistent chapter and transport rail. Study uses an indexed chapter layout, full-width timelines and tables, and a side drawer for sources and cases.
- Draw lines in order, animate a petition between gates, and reveal timeline entries on scroll. Motion follows the browser's reduced-motion preference. Each diagram has text and each drag exercise also has buttons.

## Technology

- Vite, React and TypeScript produce an offline-capable static bundle without a server runtime. CSS custom properties hold both themes.
- Motion React provides lazy-loaded slide and gate transitions. CSS handles SVG line reveals and interactive states. Intersection Observer activates timeline entries. GSAP ScrollTrigger, Lenis and WebGL were considered. Native scrolling and a small number of declarative animations match the mechanics and work on projectors and phones. D3 and Mermaid are unnecessary for fixed, ordered diagrams with accessible HTML labels.
- Fuse.js indexes the full study text for typo-tolerant search. Native dialogs provide focus containment and return, and localStorage stores per-browser study state.
- PptxGenJS writes editable text, notes, vote markers, shapes and tables in the browser and CLI. It is loaded only when requested in the app.

## Content model and components

The generator joins outline rows with slide blocks by ID and derives the eight opening and closing entries from supplied outline, report and README material. All other slide fields are read verbatim. It emits slides, sections, case fields, timeline eras, comparison tables, practice items, diagram specifications, source groups, glossary, and corrections. The parser validates counts, IDs, references and verification fields.

The shell owns mode, theme, navigation, study state and dialogs. The presentation stage uses the short-path ID list, full syllabus order and a live quiz in the closing sequence. The study library includes chapter cards, case briefs, timeline, comparisons, practice, references, corrections and saved work. The export consumes the same generated deck and teaching data.
