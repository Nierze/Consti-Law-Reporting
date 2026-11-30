---
id: readme
title: "README for the Next Agent: Constituent Power under the 1987 Philippine Constitution"
syllabus_item: "all"
type: readme
as_of: 2026-11-25
---

# README for the next agent

Task context: a law student is preparing a Constitutional Law report on constituent power under the 1987 Philippine Constitution. Your job is to turn these files into an animated, interactive website presentation. These files are the content outline; they do not contain a website. The narrative report that these files summarize is at "/Users/melchorfilippebulanon/Development/Consti Law Reporting/reports/Constituent power Philippine Constitution.md".

The topic, as scoped by the assignment: (a) constitutional manifestations of popular sovereignty: (i) constituent power (Art. XVII), (ii) electoral power, (iii) legislative initiative and referendum (Art. VI, Secs. 1 and 32; R.A. 6735; Santiago v. COMELEC, G.R. No. 127325, Mar. 19, 1997), (iv) recall (Art. X, Sec. 3; Angobung v. COMELEC, G.R. No. 126576, Mar. 5, 1997); (b) the procedure for amendment and revision (Vicente V. Mendoza, The Art of Free Society, 96 Phil. L.J. (2023); Art. XVII; Lambino v. COMELEC, G.R. No. 174153, Oct. 25, 2006). Information is current to 2026-11-25.

---

## 1. File map

| File | What it contains | How to use it |
|---|---|---|
| 00_README_for_next_agent.md | This file | Read first |
| 01_outline.md | Master outline: 102 slides in 8 sections, each with a one-line takeaway and syllabus item | The skeleton of the deck and the navigation |
| 02_content_theory_framework.md | Slides T1-T14: sovereignty, constituent versus legislative power, justiciability, the two strands | Opening act |
| 02_content_article_xvii_procedure.md | Slides X1-X18: Art. XVII text, history, amendment versus revision, joint versus separate voting, Mendoza, Cha-cha status | Core procedural act (X1-X5 serve a.i; X6-X18 serve b) |
| 02_content_lambino.md | Slides L1-L16: facts, holdings, tests, votes, opinions, MR | Case study act (b.i) |
| 02_content_initiative_referendum.md | Slides I1-I18: Art. VI, R.A. 6735, Santiago, PIRMA, local initiative, 2024-2026 | a.iii |
| 02_content_recall.md | Slides R1-R14: Art. X, Sec. 3, LGC, R.A. 9244, Angobung and related cases | a.iv |
| 02_content_electoral_power.md | Slides E1-E14: Art. V, suffrage cases, plebiscites | a.ii |
| 03_case_digests.md | 31 digest entries: facts, issue, ruling, doctrine, vote, separate opinions, G.R. number, date, ponente | Detail pages and pop-ups behind each case name |
| 04_timeline.md | Five-era chronology table to 2026-11-25 with track and verification columns | Animated timeline |
| 05_comparison_tables.md | Eight tables: amendment versus revision; modes of proposing; initiative versus referendum versus plebiscite; recall; thresholds; Santiago versus Lambino; article numbering; manifestations grid | Interactive tables and toggles |
| 06_interactive_ideas.md | 35 quiz questions, 38 flashcards, 10 spot-the-issue scenarios, 10 diagram specs (with Mermaid for two flowcharts) | Interactivity layer |
| 07_sources_and_citations.md | Bibliography with URLs and verification status; "Do not cite" list | Footnotes, source drawer |

Every content file starts with YAML front-matter (id, title, syllabus_item, type) and is split into slide-sized blocks headed "### Slide <ID>: <title>". Each block has: Key point, Plain-language explanation, Quote / provision (verbatim), Citation, Status. Treat these field names as a schema: they map to a slide title, a hero sentence, body text, a blockquote, a source footer and a verification badge.

Where a quotation in a block ends with "(lawphil text; some punctuation missing in the source)" or similar, keep the note; the source text itself has typos that must not be silently fixed.

---

## 2. Suggested slide and section flow

Recommended order (syllabus order): Opening (3) -> Section 1 theory (14) -> X1-X5, Art. XVII text (5, a.i) -> Section 6 electoral power (14, a.ii) -> Section 4 initiative and referendum with Santiago (18, a.iii) -> Section 5 recall with Angobung (14, a.iv) -> X6-X18, procedure and Mendoza (13, b) -> Section 3 Lambino (16, b.i) -> Closing (5). About 102 slides; at 1.5 minutes per slide a full run is about 2.5 hours, so build a "short path" using the slide list below.

Short path (about 25 slides): T1, T3, T9, T13, X2, X3, X4, X10, X12, X13, L1, L5, L9, L12, I1, I8, I9, I11, R1, R2, R8, E1, E2, E5, C1.

Alternative order: keep Art. XVII, Lambino and Santiago together (file order). Use this if the audience is being tested mainly on procedure.

Navigation: use the syllabus codes (a.i, a.ii, a.iii, a.iv, b, b.i) as a top-level progress bar. Each slide should show its status badge (VERIFIED-PRIMARY, VERIFIED-QUOTED-IN-DECISION, SECONDARY, UNVERIFIED, SYNTHESIS).

---

## 3. Animation and interactivity notes

- Opening: animate the sentence "Sovereignty resides in the people" splitting into four streams (constituent, electoral, initiative and referendum, recall) that later reconverge at COMELEC (Art. IX-C, Sec. 2(1)).
- Art. XVII: animate the three proposing branches converging on the plebiscite (spec D1 in 06_interactive_ideas.md). Show the Sec. 2 branch stalled at "needs a valid enabling law" (reported status as of Mar. 2026).
- Lambino: a token moves through the two-stage flowchart (D2) and stops at the full-text gate, then the revision gate. A 15-seat vote chart (D5) lets the user toggle between the 8-7 dismissal vote and the "ten Justices on R.A. 6735" tally, with a caution banner.
- Santiago and Lambino: the "complete in itself" tag should be attached to Santiago only. Offer a click-to-reveal "common mistake" card: "'Complete in itself' is not a Lambino holding."
- Recall: toggle "before 2004" and "after R.A. 9244" to swap the preparatory recall assembly and flat 25% for the sliding scale (D6, Table 4a).
- Timeline: scroll-driven; color by track; show verification badges as outlines; end with the "as of 2026-11-25" marker and the caveat that no verified Cha-cha action was found June to November 2026 (absence of results is not proof of absence).
- Quote cards: render the verbatim quotes in a distinct typographic style; show the citation on hover or tap; never paraphrase inside a quote card.
- Source drawer: link every citation to 07_sources_and_citations.md rows; mark rows UNVERIFIED in a muted style.
- Accessibility: provide text equivalents for every diagram (the diagram specs are written as text for this purpose); keep animation optional (respect reduced-motion).
- Do not invent facts to fill animation. If a slide needs an image or figure that is not in these files, use a neutral diagram, not new claims.

---

## 4. Corrections and discrepancies found (must appear in the presentation)

Six headline corrections (put these in a dedicated slide, C2, and flag them on the relevant content slides):

1. **Art. XVII, Sec. 1 has two modes, not three.** Congress (three-fourths vote of all its Members) and a constitutional convention. People's initiative is in Sec. 2 and covers amendments only. Lambino counts initiative as the "third mode" across Secs. 1-2. (Slides X2, X3.) Also, Sec. 2's five-year clause reads "nor oftener than once every five years thereafter."
2. **Lambino was 8-7 on dismissal.** "Complete in itself" is Santiago's non-delegation test, not a Lambino holding. Lambino's rule is the full-text requirement on the signature sheet (and the amendment-only limit). The lawphil copy of Lambino misprints the vote line after "SO ORDERED" (it lists every other Justice as concurring); do not cite that line. Also: "8-7 on revisiting Santiago" is imprecise: the ponencia took no vote on revisiting; the "ten Justices" figure concerns R.A. 6735's sufficiency, in a statement from the Nov. 21, 2006 motion-for-reconsideration release. (Slides L1, L11, L12, L14, I9.)
3. **The syllabus's "Art. IV" for electoral power is wrong for the 1987 Constitution.** Art. IV is Citizenship; Art. V is Suffrage. (The likely explanation, typo or a Citizenship-plus-Suffrage pairing, is inference.) (Slide E1, Table 7.) Related: absentee voting is in Art. V, Sec. 2, not Sec. 1.
4. **The Juris PH digest of Santiago states the opposite of the majority holding.** The Juris record for G.R. No. 127325 is Puno, J.'s separate opinion; its AI digest says R.A. 6735 "clearly implements the people's initiative" and the petition was "dismissed." The majority held R.A. 6735 inadequate and ordered COMELEC to dismiss the Delfin petition. No Juris PH digest is cited anywhere in these files. (Slides I11, I18; sources Part 8.)
5. **Mendoza's article is a short lecture essay (96 Phil. L.J. 467-474, the Inaugural Magister Lecture of June 30, 2023).** Its one doctrinal point is that Congress acting as a constituent assembly under Art. XVII, Sec. 1 should meet jointly and vote separately. It does not discuss Lambino, Santiago, people's initiative or the amendment-revision tests. Footnote 14 miscites the 1935 article as XIV (the cases and lawphil place it in Art. XV, Sec. 1). (Slides X13, X14.)
6. **Flagged gaps from the researchers:** (a) reporter citations (Phil. and SCRA) were largely recorded from memory; for Lambino use only "536 Phil. 1" (E-Library label); "505 SCRA 160" and "536 SCRA 1" appeared in the notes from memory and conflict; (b) the Nov. 21, 2006 Lambino motion-for-reconsideration resolution text was not retrieved (only a blog reproduction of the Court's press statement and a GMA report quoting a Senate resolution); (c) all 2024-2026 developments rest on news summaries, Wikipedia or search snippets, and several news pages returned HTTP 403; no verified Cha-cha action was found for June 1 to Nov. 25, 2026; (d) COMELEC Resolution No. 10649 (recall, Jan. 31, 2020; text is a scanned image) and the Marquez v. COMELEC notice (G.R. No. 238274; LegalDex summary only) are unchecked, as are Res. No. 10650, Minute Res. 26-0223, R.A. 12326, S.B. 2595's status, and the Nov. 2025 BSKE decision.

Additional discrepancies found in the notes (each is handled where it appears):

- Lambino's own text says the 1987 plebiscite was "held on 11 February 1987"; the plebiscite was Feb. 2, 1987 and the proclamation (Proclamation No. 58) Feb. 11. Use Feb. 2 as the ratification date (De Leon v. Esguerra).
- Santiago's date: lawphil's index prints "March 14, 1997"; the caption and every later citation use March 19, 1997. The TRO date appears as Dec. 19 (narrative) and Dec. 18 (fallo) inside Santiago.
- GMA (Mar. 12, 2024) says R.A. 6735 "was passed in 1994"; it was approved Aug. 4, 1989.
- Two cases named "Garcia v. COMELEC": G.R. No. 111230 (Sept. 30, 1994) is the local-initiative case; G.R. No. 111511 (Oct. 5, 1993) is the recall case. Both digests on Juris PH name the wrong ponente (Puno, J. wrote both). Puno's Santiago footnote dates the 1994 Garcia as "September 26, 1996" (the Subic Bay date).
- Gonzales v. COMELEC (1967, G.R. Nos. L-28196 and L-28224) is the constitutional-amendment case; a different Gonzales v. COMELEC (1969, G.R. No. L-27833) concerns free speech.
- Angobung cites "Section 69(d)" of the Local Government Code for the 25% rule; as printed, it is Sec. 70(d). R.A. 9244's caption says "Title One" where the Code shows recall in Title Two.
- The assignment listed Nachura and Reyes as Lambino Justices; neither sat in 2006 (Nachura appears as Solicitor General). The Lopez v. Gonzales and Livingston cases named in the assignment are not cited in Lambino; the cases it relies on are Livermore v. Waite, McFadden v. Jordan, Amador Valley, Adams v. Gunter, Holmes v. Appling and Lowe v. Keisling.
- Raul Lambino led the 2006 signature campaign in the decision (Feb. 15, 2006; his Wikipedia page says 2005); the notes could not verify that he or the same group ran the 2023-2024 PIRMA drive (named lead convenor: Noel Oñate).
- Date of COMELEC's suspension of initiatives: Jan. 29, 2024 (the Philstar article retrieved in full) versus Jan. 30 (Wikipedia); the Philstar article is the stronger source.
- "RBH No. 7" names two measures in the notes: Sen. Robin Padilla's Feb. 5, 2024 Senate resolution on separate voting and the House's economic-provisions resolution passed 288-8-2 on Mar. 20, 2024. The notes do not say why; chamber-specific numbering is the likely explanation (inference).
- Ynares-Santiago: one note describes her Lambino opinion as dissenting on the Santiago point; her own WHEREFORE is "I vote to DISMISS the petition in G.R. No. 174153" (separate opinion concurring in the result). The opinions' text is the stronger source. The "Constitution of Sovereignty" passage is attributed to her in one note by page breaks only; Azcuna's version is verified.
- One note says it recalls but did not verify that Lambino "dismissed for non-compliance with Art. XVII, Sec. 2's 'directly proposed by the people' requirement and because the changes were a revision"; the other note read the full text and confirms it, so use the latter.
- Recall: the Court's "Section 69(d)"; Paras concerns the SK election while Angobung speaks of "Barangay Elections"; "Mendoza v. COMELEC" cases located are election protests, not recall; the Feb. 2015 ruling on how the one-year limit is counted (Bayron) is reported only in news.
- Names in earlier briefs that could not be located as described: Aurelio, Dumlao, a Pimentel initiative case, "Garcia v. Comelec (1992)," "Pilar Somera," "Ceriola," "Lazatin" and "Pamaong" as recall or initiative cases, and a "Bayanihan" Cha-cha effort. Do not use them.
- Juris PH digest errors: see sources Part 8.

Rule for conflicts among notes: where the notes conflict, prefer the source that read the full decision text over a source that relied on memory, search snippets or a secondary report, and prefer a primary opinion over a database digest.

---

## 5. Quality rules for the website

1. Keep verified and unverified labels as they appear; never upgrade UNVERIFIED or SECONDARY to VERIFIED.
2. Keep quotes verbatim; do not edit punctuation inside quotation marks.
3. Do not cite anything listed in sources Part 8 (Juris PH digests; pages that returned HTTP 403).
4. Keep the corrections visible: a badge "Corrected" on affected slides.
5. Label the hierarchy of manifestations (slide T13, diagram D3) as a synthesis, not an authority.
6. Put the as-of date (2026-11-25) in the footer.

---

## 6. Glossary

- **Constituent power:** the people's original power to make, amend or revise their constitution. In Philippine decisions: "part of the inherent powers of the people as the repository of sovereignty" (Gonzales).
- **Constituted (legislative) power:** power the Constitution itself creates, such as Congress's lawmaking power; "derivative legislative power" in Bernas's phrase.
- **Constituent assembly (Con-Ass):** Congress when it proposes amendments or revisions under Art. XVII, Sec. 1(1); its Members act "as component elements of a constituent assembly" (Gonzales). Not the same as ConCon.
- **ConCon (constitutional convention):** a body of elected delegates called under Art. XVII, Secs. 1(2) and 3 to propose amendments or revisions.
- **Amendment:** an alteration of one or a few specific and separable provisions (Bernas, as quoted in Lambino).
- **Revision:** a re-examination of the entire document or of provisions with over-all implications (Bernas); a change that alters a basic principle or the substantial entirety (Lambino).
- **People's initiative (on the Constitution):** direct proposal of amendments by the people on a petition of 12% of registered voters with 3% per legislative district (Art. XVII, Sec. 2).
- **Initiative (statutory or local):** the people's power to propose and enact laws or local ordinances (Art. VI, Sec. 32; R.A. 6735; R.A. 7160).
- **Indirect initiative:** a proposition sent to Congress or a local legislative body for action (R.A. 6735, Sec. 3(b)).
- **Referendum:** the electorate's approval or rejection of an act already passed by a legislative body (R.A. 6735, Sec. 3(c)). Sanidad used "referendum" for a consultative vote.
- **Plebiscite:** the vote that ratifies a constitutional amendment or revision (Art. XVII, Sec. 4) or approves territorial or autonomy changes (Art. X, Secs. 10 and 18); R.A. 6735 uses it narrowly for constitutional initiative.
- **Recall:** removal of a local elective official before the end of the term by the registered voters of the unit for loss of confidence (Art. X, Sec. 3; R.A. 7160, Secs. 69-75).
- **Preparatory Recall Assembly (PRA):** the representative body formerly able to initiate recall; abolished by R.A. 9244 (2004).
- **Suffrage:** the right to vote (Art. V).
- **Registered voter:** person registered to vote; the base for all signature percentages.
- **Legislative district:** the unit used for the 3% distribution rule.
- **Enabling (implementing) law:** a statute that makes a constitutional provision operative; needed for Art. XVII, Sec. 2 (Santiago).
- **Self-executory:** operative without implementing legislation; Santiago held Art. XVII, Sec. 2 "not self-executory."
- **Non-delegation:** the rule that delegated power may not be re-delegated; a law may empower an agency only if "complete in itself" and with a "sufficient standard" (Santiago).
- **Full-text rule:** Lambino's requirement that the people sign a petition containing or expressly attaching the full text of the proposed amendments.
- **Logrolling:** bundling unrelated proposals so voters accept or reject them together; treated as violating the one-subject rule (R.A. 6735, Sec. 10(a)).
- **Political question:** a question "to be decided by the people in their sovereign capacity" or committed to the political departments (Tanada v. Cuenco); versus a justiciable question that courts decide.
- **Justiciable:** a question courts may decide; the manner of proposing and ratifying amendments is justiciable (Gonzales; Sanidad).
- **Ponente:** the Justice who wrote the Court's decision.
- **En Banc:** the Supreme Court sitting as a whole.
- **Grave abuse of discretion:** the standard for certiorari against COMELEC.
- **COMELEC:** Commission on Elections (Art. IX-C); enforces and administers election, plebiscite, initiative, referendum and recall laws (Sec. 2(1)).
- **Con-Com:** the 1986 Constitutional Commission; its Record is cited as R.C.C.
- **RBH:** Resolution of Both Houses (a Cha-cha vehicle), as used in news about 2024-2026.
- **BSKE:** Barangay and Sangguniang Kabataan Elections.
- **BARMM:** Bangsamoro Autonomous Region in Muslim Mindanao.
- **BTA:** Bangsamoro Transition Authority, the interim government of the Bangsamoro region.
- **BOL:** Bangsamoro Organic Law (R.A. 11054), the law establishing the Bangsamoro region's governing framework.
- **GAA:** General Appropriations Act.
- **Sanggunian:** a local legislative body.
- **Certiorari:** in these cases, a petition asking a court to set aside or modify an act taken without or in excess of jurisdiction, including when grave abuse of discretion amounts to a jurisdictional error (Rule 65).
- **Mandamus:** a remedy asking a court to compel the performance of a duty specifically required by law (Rule 65).
- **Temporary restraining order (TRO):** a short-term court order that pauses a challenged act while the court considers whether to grant preliminary relief (Rule 58).
- **Moot:** a live controversy has disappeared, so a ruling would generally have no practical effect.
- **Ultra vires:** beyond the legal powers of the person or body that acted.
- **Res judicata:** the rule that a final judgment can prevent the same claim or an issue already decided from being litigated again.
- **Ratification:** the voters' formal approval of a proposed constitutional change in a plebiscite (Art. XVII, Sec. 4).
- **Obiter dictum:** an observation in a judicial opinion that was unnecessary to decide the case and carries no binding force as precedent.
- **Ponencia:** the main written opinion of the court, authored by the ponente.
- **Fallo:** the part of a decision that states the court's formal judgment or orders, often introduced by “WHEREFORE.”
- **Concurring opinion:** a separate opinion that agrees with the judgment and gives additional or different reasons.
- **Dissent:** a separate opinion explaining why a judge disagrees with all or part of the court's judgment.
- **Initiative:** a procedure by which voters directly propose a measure. The rules depend on whether the proposal concerns ordinary legislation, a local measure, or the Constitution.
- **Fair submission:** presenting a constitutional proposal so voters have a meaningful opportunity to understand it before voting.
- **Single plebiscite:** in Tolentino, the requirement under the 1935 Constitution to submit the convention's proposals together in one vote, giving voters the context to assess them.
- **Quantitative test:** in Lambino, examining how many constitutional provisions the proposal affects and how extensively it changes them.
- **Qualitative test:** in Lambino, asking whether a proposal changes the basic governmental plan or a fundamental constitutional principle.
