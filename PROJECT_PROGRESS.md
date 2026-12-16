# MatrixMind — project progress

**Release status:** The student approved Phases 0–14 and authorized production publication to [MatrixMind](https://matrix-mind-two.vercel.app/). Codex prepared the release, refreshed dashboard captures and repeated the [release checks](docs/QA_REPORT.md#production-release-checks). Phase 15 remains separate and awaits approval. Earlier checkpoints below describe the state at the time of each audit.

| Completed phases | Delivered | Source and file inventories |
| --- | --- | --- |
| 0–2 | Requirements and roadmap; local Vite/React setup; responsive routing, themes and dashboard | [Interface and navigation](#phase-2--interface-and-navigation) |
| 3–5 | Exact rational arithmetic, editable matrix grids, five basic operations and manual elementary row operations | [Fraction and input](#phase-3--fraction-arithmetic-and-dynamic-matrix-input), [basic operations](#phase-4--basic-matrix-operations), [row workspace](#phase-5--elementary-row-operations) |
| 6–7 | Automatic RREF, rank classification, Gaussian elimination, back substitution, parametric solutions and verification | [RREF](#phase-6--automatic-rref-calculator), [systems](#phase-7--gaussian-elimination-and-linear-systems) |
| 8–9 | Three determinant algorithms, two inverse algorithms, method comparison and exact identity-product verification | [Determinants](#phase-8--determinant-calculator), [inverses](#phase-9--matrix-inverse-calculator) |

**Phases 10–11 release verification:** Testing the public RREF presentation exposed a keyboard issue: clicking the last step disabled the focused button, so Escape could miss the dialog. Presentation shortcuts now listen on the document only while the modal is open. With the regression test, 89 focused visualization and practice tests and all 407 tests across 10 suites passed; the Vite production build passed. No lint command is configured. The phase sections below retain the historical implementation and local QA records.

## Phase 14 — Comprehensive testing, debugging and optimization

**Historical local audit, before release approval:**

The [QA report](docs/QA_REPORT.md) records eight independent exam checks, seven end-to-end workflows, 224 viewport/theme checks and 15 rendered worksheets (74 pages). **479 tests passed, 0 failed; production build passed; no lint command configured.** A damaged saved calculation can now be rejected without changing the stored record. A dense permutation table no longer overlaps its footer. The dashboard loads 6,442 fewer bytes of decoded JavaScript.

Phase 14 files: [router](src/App.jsx), [history validator](src/services/calculationHistory.js), [PDF sizing](src/services/pdfExport.js), [Geometry Studio import cleanup](src/pages/GeometryStudio.jsx), [history tests](src/tests/calculationHistory.test.js), [coordinate tests](src/tests/applications.test.js), [worksheet tests](src/tests/worksheet.test.js), [README](README.md), this log and the [QA report](docs/QA_REPORT.md). Previous phases’ uncommitted work is preserved.

The student approved Phases 0–13. Codex performed this local QA; no student contribution to these fixes or official grade is assumed. Remaining: student review, optional second-browser/physical-print check, and approval before publication or Phase 15. No commit, push or deployment.

**Final resume checkpoint (December 16):** No interrupted source edit remained. The full 479-test suite and production build passed again. The tested dashboard assets and PDF exporter build hash matched, and direct access to the rebuilt history route returned HTTP 200. Only the QA report and this checkpoint needed updating. **Next task: student review of Phase 14; wait for explicit approval.**

## Phase 13 — Calculation history and PDF export

**Recovery checkpoint:** Calculator capture, manual session saving, application snapshots, history management, restore, dashboard recents, practice isolation, export settings and structured worksheets are implemented. IndexedDB retains exact BigInts and writes summaries and full records together. The 26 focused tests passed before interruption. The first four PDFs were generated and inspected; their pagination was then improved to group operation headings with matrices. Browser QA then verified persistence through reload, all 10 workspace restores, duplicate prevention, the dashboard's five recent records, favorite/rename/delete, phone layout, and exports for each business and geometry workspace. The full suite passed (471 tests) and the production build passed. Four downloaded PDFs matched their previews byte-for-byte. Inspection identified a tall-bracket rendering issue; the worksheet renderer now uses full-height table borders around individually typeset matrix cells. No work is staged.

### Phase 13 verification and review

[Open local history](http://127.0.0.1:4183/history) · [Dashboard](http://127.0.0.1:4183/) · [Actual worksheet screenshot](docs/screenshots/solution-worksheet.png). To reproduce the preview: `npm run build`, then `npm run preview -- --host 127.0.0.1 --port 4183`. Return to the same origin and browser to see your history.

| What was checked | Result |
| --- | --- |
| Automated regression | 26 focused history/worksheet tests passed first; all 471 tests passed, 0 failed, across 13 suites, including earlier exact-math and application tests. |
| Production | Vite build passed. Export code loads on demand; its approximately 620 kB uncompressed chunk triggers a size warning, not a build failure. No lint script is configured. |
| History in the browser | Saved 14 records: five basic matrix operations, manual rows, RREF, systems, determinant, inverse and four application types. Reload preserved them. Restoring across all ten workspaces did not append duplicates; an explicit recalculation did. Checked five dashboard recents, favorite, rename, list/grid, cancellation, bulk deletion and clearing. Dark mode and a 375 px layout were exercised without page overflow. No runtime or console errors were observed in these checks. |
| Export in the browser | Opened worksheets for basic and manual calculations and all four applications. A completed exam exported independently of general history; an active exam did not offer the export. Tested alternative detail, notation, number display and orientation. The Print action invoked the preview window’s print function; no physical print was verified. |
| Download and layout | Four downloads from the export dialog were byte-identical to their previews and reopened with a separate native PDF renderer. Visually inspected all 33 pages, including pagination, augmented dividers, tall brackets and fractions. |

**Local sample files** (in `output/pdf/`, intentionally ignored by Git):

| File | Pages | Independent mathematical check |
| --- | ---: | --- |
| `rref.pdf` | 3 | Substituting $(13/5,-2/5)$ gives the original right-hand sides 4 and 7. |
| `rref-advanced.pdf` | 17 | The 5-variable example records 25 row operations, with solution $(40,-29/3,-58/3,76/3,-74/3)$. |
| `determinant.pdf` | 9 | The worked determinant is 256. |
| `inverse.pdf` | 4 | The inverse rows are (3/5, −7/10) and (−1/5, 2/5); both product orders give identity. |

**Changed files, by responsibility:**

- **Capture and restore:** [storage service](src/services/calculationHistory.js), [capture component](src/components/CalculationCapture.jsx), [restore gate](src/components/RestoreGate.jsx), [router](src/App.jsx), [layout](src/components/MainLayout.jsx) and [draft input](src/components/MatrixDraft.jsx). IndexedDB commits the small list entry and full exact snapshot in one transaction; the list need not load every worked solution.
- **Manage and revisit:** [history page](src/pages/History.jsx), [shared record list](src/components/HistoryList.jsx), [dashboard](src/pages/Dashboard.jsx), [workspace pages](src/pages/WorkspacePages.jsx) and [styles](src/styles/history.css). Practice remains separate.
- **Capture at the tool:** [basic operations](src/pages/MatrixCalculator.jsx), [manual rows](src/pages/RowOperations.jsx), [RREF](src/pages/RrefCalculator.jsx), [systems](src/pages/LinearSystemSolver.jsx), [determinants](src/pages/DeterminantCalculator.jsx), [inverses](src/pages/InverseCalculator.jsx), [business applications](src/pages/BusinessApplication.jsx), [geometry](src/pages/GeometryStudio.jsx) and [practice review](src/components/PracticeReview.jsx).
- **Export:** [export button](src/components/ExportButton.jsx), [settings and preview](src/components/ExportModal.jsx), [worksheet content](src/services/worksheet.js), [mathematical layout](src/services/worksheetDom.js) and [PDF pagination and rendering](src/services/pdfExport.js). The worksheet reads snapshots from the calculation, rather than running a second solver. Each row operation can therefore show the matrix that actually resulted from it.
- **Verification and handoff:** [storage tests](src/tests/calculationHistory.test.js), [worksheet tests](src/tests/worksheet.test.js), [dependencies](package.json), [lockfile](package-lock.json), [README](README.md), this log and the worksheet screenshot above. Earlier Phase 12 changes remain in the working tree.

**Student exercise / manual checklist:** Solve the two-equation example from the README, favorite it, give it a note and reload. Find it using a filter, restore it and check the original RHS. Export a detailed fraction worksheet; work out the second row immediately after subtracting three times the normalized first row. You should get $(0,-5/2\mid1)$. Compare it with the PDF, then try decimal display: the underlying answer must not change. Cancel a deletion before testing confirmed deletion on a disposable record.

**Five review questions:**

1. Why use IndexedDB instead of a JSON preference string for a worked solution? IndexedDB can store nested arrays and exact BigInt values directly, without rounding or custom JSON conversion.
2. Why save a summary and a full snapshot in one transaction? A failed write must not leave a clickable history entry without its solution.
3. Why does restoring a calculation not count as a new calculation? It reopens a saved result; only a new calculation or save should change the record list.
4. Why keep a matrix after each elementary operation? The final RREF cannot tell you which valid intermediate operations were actually used.
5. Does exporting a decimal worksheet change the fraction? No. The number-format choice affects the representation, not the saved rational or the solver.

**Limitations and next step:** Records belong to this browser and origin. Storage limits and deletion of site data can prevent recovery; PDFs are not history backups. The worksheet body is rasterized, not a tagged or reliably searchable PDF. Large problems can produce long worksheets. Student approved Phases 0–12; Codex recovered, corrected, tested and documented the Phase 13 implementation. No student implementation or Phase 13 approval is assumed. Next: student review only; do not commit, push, deploy or start Phase 14 without approval. Suggested future commit: `feat: add local calculation history and A4 solution exports`.

## Phase 12 — Real-world applications

**Local review:** [Applications dashboard](http://127.0.0.1:4182/applications). To reproduce, run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4182`. The production site above still serves the approved Phase 11 release.

### Code walkthrough and file inventory

1. **Choose a scenario.** The existing [router](src/App.jsx) lazy-loads the new [applications dashboard](src/pages/RealWorldApplications.jsx). Each of its four cards has a slider and a live formula. The updated [workspace registry](src/data/workspace.js) supplies the same names, routes and icons to the home dashboard, navigation and page titles. The old placeholder was removed from [WorkspacePages](src/pages/WorkspacePages.jsx).
2. **Edit a business problem.** [Editable examples](src/data/applicationExamples.js) supply two fictional datasets per business and preserve overlapping entries on resize. [BusinessApplication](src/pages/BusinessApplication.jsx) holds drafts and selection; edits derive a new result or a validation error instead of leaving an old answer on screen. The new [business models](src/applications/business.js) call the existing exact solver, verification and matrix operations. The UI reads the returned steps directly into the Phase 10 solution player. PHP rounding happens only at display time.
3. **Compose a drawing.** [GeometryStudio](src/pages/GeometryStudio.jsx) holds editable vertices, a transformation list and an undo/redo cursor. [Geometry math](src/applications/geometry.js) builds homogeneous matrices, multiplies each new operation on the left, and returns original, intermediate and final coordinates. The rotation animation varies the angle, not the straight-line distance between endpoints.
4. **Render the result.** The [coordinate plane](src/components/CoordinatePlane.jsx) maps math coordinates to SVG pixels: screen x = center x + scale × x; screen y = center y − scale × y. Panning changes the center; zooming changes the scale, never the coordinates. [Shared controls, tables and charts](src/components/ApplicationTools.jsx) use HTML and CSS. The [application stylesheet](src/styles/applications.css) reuses theme variables; wide tables scroll locally. No package, lockfile or Vercel config changes.
5. **Check the models.** [Phase 12 tests](src/tests/applications.test.js) compare independent expected answers, classification, ties, shortages, exact fractions, geometry order and rotation distances. Documentation updates: [README](README.md), this progress log, [dashboard screenshot](docs/screenshots/applications-dashboard.png) and [coordinate plane screenshot](docs/screenshots/geometry-plane.png).

### Verification and manual review checklist

**38 focused tests passed; 445 passed, 0 failed across 11 suites.** Vite production build passed. No lint script is configured. Local browser checks covered fresh and refreshed direct routes, the four preview sliders, editable input types, sample/reset controls, validation, charts, geometry controls and both themes at 375, 820 and 1366 CSS pixels. Maximum-size sales testing exposed page overflow; after the fix the 10 × 10 view scrolled inside the matrix panel. No browser runtime, console or HTTP errors were observed in the final four-route layout checks. Both screenshots are from the local build. This is a Vite static build using the existing SPA rewrite, not a new Vercel deployment.

| Try this locally | Expected result |
| --- | --- |
| Open Printing, switch elimination methods and expand substitution. Then make two identical quantity rows with different receipt totals. | Both methods return ₱70 and ₱180 on reset. Incompatible totals give **no solution**, not an estimated price. |
| Select Manila in Sales. Change a price, then reset. | Its dot product and charts update; original branch totals are ₱306,000, ₱210,000 and ₱315,000. Branch and product revenue both total ₱831,000. |
| Select an inventory cell, then load the alternate sample. | The first example cell explains 20 + 5 − 8 = 17. The alternate distinguishes −2 oversold from exactly zero; neither is quietly clamped. |
| In Geometry load the combined sample, play, pause, undo, redo, then fit the shape. | Vertex A follows (2, 3) → (−3, 2) → (−6, 4) → (−3, 5). The table keeps the intermediate steps even when the original outline is hidden. |
| Enter an invalid quantity or coordinate; switch theme and reopen a route directly on a narrow screen. | Invalid drafts hide dependent results. The route and theme work after refresh. Scenario edits intentionally reset. |

### Ten instructor questions with suggested answers

1. **How can two receipts identify two unknown prices?** Subtract the first equation from twice the second: $3y=540$, so the sketchbook is ₱180. Substitution gives $2x=140$, so the notebook is ₱70.
2. **Are more receipts always better?** A duplicate order provides no new independent equation. An incompatible duplicate instead proves no single price list fits all orders.
3. **Why not round each price during elimination?** A third of a peso is not exactly ₱0.33. Early rounding changes the equations. Verify with fractions first, then round for display.
4. **Why does multiplying quantities by prices produce revenue?** Each row lists one branch's units. Pair units with the matching product prices and sum the pesos. Summing by branch or by product regroups the same sales.
5. **Why can inventory be added cell by cell?** The three matrices use identical branch and product order. At each position, opening stock plus deliveries minus sales is the net balance. A negative result measures unmet stock.
6. **How does a rotation preserve size?** The columns $(\cos θ,\sin θ)$ and $(-\sin θ,\cos θ)$ are perpendicular unit vectors. Interpolating the angle keeps them that way at every frame; interpolating endpoints would cut across the circle.
7. **How do scaling, reflection and shear differ?** Scaling multiplies coordinates independently. Reflecting in the x-axis keeps x and reverses y. A horizontal shear adds a multiple of y to x, so points farther from the axis move farther.
8. **Why introduce a third coordinate for translation?** Every linear 2 × 2 map sends (0, 0) to (0, 0). With a constant 1, the extra matrix column adds a fixed offset even at the origin.
9. **Why does order matter?** With column vectors, applying A then B produces B(Ap). From (1, 0), doubling then adding (3, 0) gives (5, 0); adding first then doubling gives (8, 0).
10. **Which code decides the answer and which draws it?** The pure models call tested fraction and matrix engines without React. React displays their results; SVG reverses the screen y direction so mathematical counterclockwise rotation appears correctly. Zoom does not change any answer.

**Student participation:** Add a test where two branches tie for highest revenue but sell different total numbers of units. Predict both rankings on paper, then test your example against the sales model. The student approved the earlier phases and specified these scenarios; Codex implemented and verified this phase. No student implementation was reported. The student subsequently approved Phase 12.

**Limits and next handoff:** Printing supports 2–10 orders and 2–5 products. Sales and inventory support up to 10 × 10. Geometry supports 3–16 vertices, 12 applied transformations and coordinate/factor magnitudes up to 1000. Non-quarter rotations and screen rendering are approximate; business results remain exact. Browser checks simulate screen sizes, not physical device testing. At the Phase 12 handoff, history and PDF export were left to Phase 13; see the current verification record above.

## Phase 11 — Interactive practice mode

[Local practice preview](http://127.0.0.1:5173/practice) · [Dashboard](./docs/screenshots/practice-mode.png) · [Guided RREF practice](./docs/screenshots/practice-session.png) · [Play and scoring guide](./README.md#interactive-practice-mode-phase-11)

### Source walkthrough and file inventory

| New files | What to follow |
| --- | --- |
| [Problem generator](./src/practice/problemGenerator.js) | A seeded pseudorandom sequence picks sizes and values. Multiplication shares the inner dimension. For systems, start with a nonzero triangular diagonal, mix rows reversibly, choose x, and form b = Ax. For a dependent system copy a multiple of a coefficient row; leave its RHS compatible for free variables or perturb it for a contradiction. The corresponding Phase 4–9 engine solves each generated problem before use. A bounded retry compares actual inputs, not just seeds, to reduce repetition. |
| [Answer validator and scoring](./src/practice/answerValidator.js) | Normalize each entry to an exact fraction. Compare matrices entrywise; never compare answer strings. Verify unique solutions in the original equations. For a parametric family check Ap = b, Av = 0 for every direction, and enough independent directions to span the nullspace. Scoring is derived from the question record, not a counter incremented on every render. |
| [Hint engine](./src/practice/hintEngine.js) | Move from concept to location to substituted expression. In manual work, reduce the student's **current** matrix to suggest a next move. The suggested route is not the grading rubric: any legal path to the exact RREF or a valid REF is accepted. |
| [Session state](./src/practice/session.js) and [storage](./src/practice/practiceStorage.js) | Each action updates one question. Non-exam feedback is immediate; exam marking waits for final submission. Every action checks the absolute deadline before applying edits. Versioned LocalStorage records contain seeds, text drafts, compact operation lists, flags, hints, timings and outcomes. Restoring replays the saved operations with the same engine. Points, accuracy and streaks are derived from those records. |
| [Practice page](./src/pages/Practice.jsx), [dashboard](./src/components/PracticeDashboard.jsx), [session](./src/components/PracticeSession.jsx), [results and review](./src/components/PracticeReview.jsx) | The page owns persistence, countdown and resume. The dashboard configures topics, mode and difficulty; the session maps the problem to the existing grid or row workspace. Review shows the submitted answer, correct result and exact replay using the existing solution player. |
| [Practice styles](./src/styles/practice.css), [practice tests](./src/tests/practice.test.js), [dashboard screenshot](./docs/screenshots/practice-mode.png), [session screenshot](./docs/screenshots/practice-session.png) | Responsive practice layout, accessibility labels and feedback, deterministic correctness checks and real browser captures. |

**Modified:** [App routing](./src/App.jsx) now lazy-loads the practice route; [workspace pages](./src/pages/WorkspacePages.jsx) no longer export the placeholder. The [dashboard tool description](./src/data/workspace.js) now describes practice beyond pivots. The [row workbench](./src/components/RowWorkbench.jsx) accepts a practice context: retain manual operation preview, history and undo/redo, but keep assistance under the practice mode’s rules and prevent replacing the assigned matrix. Updated this log and the [README](./README.md). The solver implementations, dependency lock and Vercel configuration were not changed.

### Verification and limitations

- **51 focused practice tests passed**. Eight seeds × eleven topics × three difficulties exercised **264 generated cases**. Additional tests covered equivalent decimals/fractions, alternate RREF paths, independent parametric directions, singular/inconsistent cases, state-sensitive hints, exam restrictions, scoring, skipped questions, deadline expiry using fake time, and storage restoration/reset.
- **406 tests passed; 0 failed across 10 suites.** Local Vite production build passed. No lint script is configured.
- A fresh isolated Edge profile exercised the actual production bundle at the practice route. It completed all eleven topics with engine-verified answers, including manual RREF and Gaussian elimination; checked invalid and incorrect answers, hints, reveals, review and replay; exhausted the Challenge hint allowance; flagged, saved and resumed an Exam after reload; and verified overdue Timed practice finished on restoration. The dashboard fit 390, 820 and 1440 px; a dark mobile session had no horizontal page overflow. No runtime, console or failed HTTP requests were observed in this check.
- Records are browser- and origin-specific. The dev and production-preview ports have separate histories. Clearing site data removes them; blocked/full storage may prevent restoration. Use one tab per active session. Time is wall-clock time, including time away. Unanswered counts refer to questions actually issued; generated-on-demand modes do not invent a remaining question quota. Exam mode is for self-study, not secure proctoring.
- Systems accept exact vectors and optional structured parametric families, not free-form symbolic input. Responsive sizes were simulated, not tested on physical devices. These QA results describe the pre-release build.

### Manual review checklist

1. Start Guided matrix multiplication. Leave one entry blank, try a wrong value, then correct it using an equivalent fraction. Check the highlighted positions, point breakdown and review player.
2. Start manual RREF, take a different legal operation, request a hint, and use undo/redo. Check progress without a penalty. Reach the exact RREF, or try the separate direct-entry option.
3. In Gaussian practice, reach REF and back-substitute. For a hard dependent system, distinguish an incompatible RHS from a free variable. Optionally enter a particular point and independent directions.
4. In Challenge, use three hints across the session and check the fourth is unavailable. Reveal one question, finish, and retry the missed question from results.
5. In Exam, flag a question, save an answer and refresh. Resume, navigate back, and submit. Confirm no hints or correctness were shown before submission. In Timed, refresh and confirm the time does not reset.
6. Return to the dashboard and review topic accuracy, streaks, average time and previous sessions. Try the reset confirmation and cancel it before choosing whether to remove your practice data.

### Five instructor defense questions

1. **How do you know a generated unique system really has a solution?** Choose x first and calculate b = Ax. Construct A from an invertible triangular matrix using reversible row operations, so x exists and is unique.
2. **How can two identical coefficient rows lead to two different classifications?** When their right-hand sides agree, one equation is redundant; a rank-deficient consistent square system has free variables. Different constants make the equations contradictory.
3. **Why accept 0.5 for 2/4, or a different RREF path?** Both numbers normalize to the same numerator and denominator. Likewise, RREF is unique for a row-equivalence class; grade the final exact matrix, not the sequence of swaps or replacements.
4. **Why isn’t one correct vector enough to verify an infinite answer family?** A point proves consistency, not completeness. Its directions must be in the nullspace, independent, and as numerous as the nullity.
5. **Why doesn’t reopening the page restart a timer or award points again?** The saved deadline is a timestamp, not a decreasing counter. Finished questions cannot be graded again; reports derive their score from saved outcomes instead of incrementing it on display.

**Student exercise:** In the practice tests, add an explicit case where the same dependent system has an incompatible RHS after changing just one constant. Predict the classification before running it and explain why no row-operation path could fix the contradiction. This is an invitation to contribute, not a claim of student implementation. The student approved Phase 10 and specified Phase 11; Codex implemented and verified this local revision. The student subsequently tested and approved both phases; Phase 12 requires separate approval.

## Phase 10 — Interactive mathematical visualization

[Local RREF workspace](http://127.0.0.1:5173/rref) · [Classroom screenshot](./docs/screenshots/solution-player.png) · [Playback guide](./README.md#using-the-solution-player-phase-10)

### How the player works and what changed

1. **Solve once, replay many times.** The new [frame adapters](./src/utils/solutionFrames.js) turn each calculator’s results into an ordered set of display frames. A row operation points directly to its independent before/after matrices. A pivot selection is a separate observation, not an extra mathematical operation. Dot-product and determinant running totals are assembled once with the existing exact fraction routines. Scrubbing does not call an elimination or inverse solver.
2. **Move a cursor, not the matrix.** The new [playback clock and preferences](./src/utils/playback.js) store an integer frame index and a playing flag. One timeout is scheduled for 2500 ms divided by the speed. Seek, pause, replacement and cleanup cancel it. The React effect attaches visibility/input listeners for the current result and removes them on cleanup. Hidden tabs pause without restarting themselves. Validated LocalStorage preferences survive refresh; matrices and animation positions do not.
3. **Draw the same frame everywhere.** The new [solution player](./src/components/SolutionPlayer.jsx) subscribes to that clock. It supplies the same frame to the progress bar, collapsible timeline, controls and display. A native modal dialog isolates the classroom view from the sidebar, manages modal keyboard focus and provides shortcuts without requiring the browser fullscreen API. The new [frame renderer](./src/components/VisualizationFrame.jsx) reads coordinate markers rather than changing entries. The [stylesheet](./src/styles/visualization.css) styles the roles, responsive panels and transitions; row swaps and transposes use the displayed elements’ positions to animate movement. System reduced motion suppresses both CSS and scripted motion.
4. **Integration points (modified):** [matrix results](./src/components/MatrixResult.jsx), [manual workspace](./src/components/RowWorkbench.jsx), [RREF results](./src/components/RrefSolution.jsx), [system results](./src/components/SystemSolution.jsx), [determinant page](./src/pages/DeterminantCalculator.jsx), and [inverse results](./src/components/InverseResult.jsx). RREF now has one automatic timer instead of a second independent player. The inverse workspace computes the existing exact two-sided verification once per result, including a final verification frame for nonsingular matrices.
5. **Verification and documentation:** new [visualization tests](./src/tests/visualization.test.js) and [actual screenshot](./docs/screenshots/solution-player.png); updated [README](./README.md) and this progress log. No calculator algorithm, package dependency or Vercel configuration changed.

**Worked example.** After scaling the first row of [2, 3 | 4; 3, 2 | 7] by 1/2, it is [1, 3/2 | 2]. Replacing R2 by R2 − 3R1 gives [0, −5/2 | 1]: the highlighted pivot eliminates 3, while the same multiplier must also be applied to the second coefficient and the RHS. The comparison view uses the recorded matrices; jumping back shows the old row rather than attempting to undo the operation numerically.

**Verification:** 37 focused tests, then all 355 tests passed (9 suites, 0 failures). The Vite production build passed. No lint script is configured. Local production-browser checks covered the five basic operations, manual swap, RREF, both system methods, all three determinant methods and both inverse methods. Tested presentation keyboard control, timing at 3×, persisted speed/layout, input invalidation, mathematical notation and page navigation. For the 5 × 5 permutation example, filtering reduced the timeline to three frames; the written solution restored all 122 frames (120 terms plus start/result). Inspected the actual classroom screenshot and verified no presentation horizontal overflow at 390, 820, and 1366 px; comparison stacked at 390 px. A headless browser checked reduced motion and reported no runtime/console or failed HTTP responses in the classroom smoke test.

**Limits:** Written mode renders five frames per page to keep long histories usable; every frame is reachable. The timeline includes both operations and explanatory checkpoints, so its count is not the row-operation count. Decimal matrix entries are rounded for display while computations stay exact. Presentation fills the viewport by default; optional browser fullscreen depends on host permission. Physical projector and touchscreen hardware were not tested. The screenshot was captured from the local production build.

### Student review checklist

- Load the first RREF example. Play, pause, change speed, drag the progress slider and jump to another column. Check the worked row above in both notation styles.
- Multiply two matrices; verify that a cell appears only after its final product. Try a rectangular transpose and trace an off-diagonal entry.
- Run Gaussian elimination; follow the last equation upward. Compare a zero-column or identity example with one requiring a swap.
- For determinants, inspect a nested minor and a permutation’s inversion pairs. Toggle the zero filter and confirm written mode still contains every term.
- Inspect both inverse methods, including a singular input. For an invertible matrix, the final verification must show identity in both multiplication orders.
- Enter classroom mode, use Space, arrows, Home, End and Escape. Try a narrow layout, dark mode and reduced motion. Refresh to check preferences; edit an input while playing and confirm the old answer stops.

### Five instructor questions and suggested answers

1. **Why doesn’t a jump from step 8 to step 2 introduce roundoff?** The player selects step 2’s saved exact fractions; it does not reverse six operations using decimals.
2. **What prevents two timers from advancing the same solution?** Every playback update cancels its pending timeout before scheduling another. Cleanup also cancels the timeout when the computation is replaced or its component unmounts.
3. **Why can a skipped column appear on the timeline without changing the matrix?** Looking for a pivot is an observation. If all eligible entries are zero, the algorithm advances without an elementary operation.
4. **Why do the row colors, explanation and progress slider agree?** All three read the same frame selected by the same cursor. Colors supplement text labels; they do not encode matrix values.
5. **What is saved when the browser refreshes?** Only validated display preferences such as layout and speed. Results, playback timers and mathematical histories belong to the current session.

**Participation exercise:** In the playback tests, add a case that starts at 3×, pauses one millisecond before the next tick, and changes to 0.5× while paused. Predict the cursor after ten seconds, then run the test. This is a suggested student exercise, not a claimed contribution. The student approved Phase 9 and specified Phase 10; Codex implemented and checked this local revision. The student subsequently tested and approved Phase 10.

## Phase 9 — Matrix Inverse Calculator

[Local calculator](http://127.0.0.1:5173/inverse) · [Actual two-sided verification screenshot](./docs/screenshots/inverse-calculator.png). An inverse undoes a transformation. For a square matrix this requires full rank: if two different inputs map to the same output, no inverse can tell them apart.

### Source walkthrough and file inventory

| Files | What to follow |
| --- | --- |
| New [inverse.js](./src/math/inverse.js); updated [rref.js](./src/math/rref.js) and [rowOperations.js](./src/math/rowOperations.js) | Validate square input, compute an exact determinant, then dispatch. In block mode the existing row engine accepts two square halves through 10 × 20. Pivot search and the final form check stop at the left boundary, while swapping, scaling, and replacing affect every entry. The singular result retains its rank, missed columns and entire row-operation trace. Ordinary RREF and linear-system workspaces keep their previous boundaries. |
| New [inverse page](./src/pages/InverseCalculator.jsx), [example inputs](./src/data/inverseExamples.js), [result and verification](./src/components/InverseResult.jsx), [walkthroughs](./src/components/InverseWalkthrough.jsx); updated [router](./src/App.jsx) | Seven editable examples, two methods, square grid, copy, notation, navigation and comparison. Verification reuses the Phase 4 multiplication engine and its selected-cell dot product display for each product. |
| Updated [RowMatrix](./src/components/RowMatrix.jsx), [RrefSummary](./src/components/RrefSummary.jsx), [RrefSolution](./src/components/RrefSolution.jsx), [DeterminantTerms](./src/components/DeterminantTerms.jsx) | Place the divider at the actual block boundary, show the right-block column labels and per-entry computations, and make the existing highlighted minor matrix keyboard-selectable in the inverse tool. |
| New [inverse tests](./src/tests/inverse.test.js) and [screenshot](./docs/screenshots/inverse-calculator.png); updated [README](./README.md) and this log | Regression matrices, algebraic properties, singular outcomes and review materials. No new dependencies. |

**Gauss–Jordan walkthrough.** Start with the identity because it records what the row operations do: if their combined effect is E, they turn [A | I] into [EA | E]. If EA = I, then E is the inverse. For A = [2, 1; 5, 3], scale R1 by 1/2, add −5R1 to R2, scale R2 by 2, then add −(1/2)R2 to R1. The left becomes identity and the right becomes [3, −1; −5, 2]. The test checks both full rows at **each** intermediate step. Skipping a missing coefficient pivot is allowed; using a pivot in the identity block to manufacture full rank is not.

**Adjugate walkthrough.** Compute det(A) using the Phase 8 expansion tree. If zero, stop before taking its reciprocal. Otherwise delete each row i and column j to get its minor determinant, apply the sign $(-1)^{i+j}$, transpose the cofactor matrix C, and scale by $1/\det(A)$. For the example above the minor values are [3, 5; 1, 2], the cofactors [3, −5; −1, 2], and their transpose [3, −1; −5, 2]. Here det(A) = 1. For a nonzero 1 × 1 input [a], the deleted matrix is empty, its determinant is 1 by convention, and the inverse is [1/a].

**Verification.** Compute both products from the original entries and the calculated inverse, never by inserting a prebuilt identity as the answer. For the example, the top-left entry of the first product is 2(3) + 1(−5) = 1; the top-right is 2(−1) + 1(2) = 0. Check all diagonal entries for one and every other entry for zero using exact fractions. Separately, the determinant engine computes the determinant of the result and compares it with the reciprocal of the original determinant.

**Checks completed:** 63 Phase 8 focused tests passed before edits. The focused RREF + inverse run passed 94 cases, including 50 new inverse tests; all **318 tests** and the production build passed. No lint script is configured. Tests cover all seven examples, 1–5 and 10 × 10 inputs, singular and zero matrices, fractional/decimal entries, swaps, block boundaries, snapshot replay and input immutability. They check two-sided identity, double inversion, reversed product order, transpose and reciprocal determinant. Browser checks exercised all seven examples with both methods (14 calculations), exact comparisons and both identity products for every invertible case. Both methods returned no inverse for the singular example. No console or runtime errors were reported in the example runs. The 5 × 5 exam matrix gave det(A) = 256 and det(A⁻¹) = 1/256.

**Manual review checklist**

- Load Basic 2×2, calculate, and compare the four augmented snapshots with the walkthrough. Try first/previous/next/last, show/hide all, restart and elementary notation.
- Load Fractional answer. In the adjugate walkthrough click an off-diagonal entry, inspect its deleted row/column and negative cofactor, expand/collapse the minor, and browse all four cofactors. Compare the resulting matrices.
- Verify both products and select different cells. Switch to decimal view and copy: clipboard values remain exact. Edit an input and confirm the old answer disappears.
- Load Singular matrix and Identity matrix: neither should display fictitious operations or a false inverse. Try randomize, clear, 1/0 and a 10 × 10 input. Check both themes; on a 390px viewport the full 20-column step matrix scrolled inside its panel without page overflow.

**Limits and next phase.** Gauss–Jordan supports orders 1–10. Adjugates and comparisons stop at order 5 because each entry requires a minor determinant. Inputs allow up to 132 characters per cell and 64 digits per reduced numerator or denominator. Decimal display may round to six places; calculations, dot products and copied TSV remain exact. Drafts and walkthroughs are not saved history. Phase 10 can reuse the independent row snapshots, cofactor trees and multiplication terms; it has not started. The student approved Phase 8; AI assisted Phase 9 implementation, verification, screenshot and documentation. No student implementation is claimed.

### Five instructor defense questions

1. **Why apply each row operation to both blocks?** The left block becomes EA and the right becomes EI. Changing the left alone would lose the record E needed to undo A.
2. **Why not pivot on the right when the left column has no pivot?** Only the original matrix determines invertibility. A right-side pivot cannot increase the rank of A.
3. **Why transpose the cofactors?** In $AC^T$, a diagonal entry expands det(A) along a row. An off-diagonal entry uses one row with the cofactors of another; that is the determinant of a matrix with a repeated row, hence zero. Thus $AC^T=\det(A)I$.
4. **What does a zero determinant mean for both methods?** A is rank-deficient: Gauss–Jordan cannot produce identity on the left, and the adjugate formula would divide by zero. Singularity is a valid answer, not an input error.
5. **Why check identity products if the reciprocal determinant matches?** A determinant is only one number; different matrices can share it. The two products test the actual undoing transformation entry by entry.

**Student exercise:** write a regression test for [1, 2; 0, 1]. Predict the sign of the off-diagonal inverse entry, then verify the cancellation in both product orders. Share the test for review.

## Phase 8 — Determinant Calculator

[Local calculator](http://127.0.0.1:5173/determinant) · [Actual comparison screenshot](./docs/screenshots/determinant-calculator.png). The determinant is a signed scale factor: its magnitude measures how much a transformation scales volume, and a negative sign means orientation reverses. A zero determinant means volume collapses, the rows and columns are dependent, and the transformation cannot be inverted. The ordinary determinant compares volumes **in the same dimension**, which is why the matrix must be square.

### Source walkthrough and file inventory

| Files | How they work |
| --- | --- |
| New [determinant.js](./src/math/determinant.js); updated [rref.js](./src/math/rref.js) | Validate the square, copy the input, then dispatch by method. Keep a nonzero diagonal pivot; otherwise take the first nonzero below. Call the existing Gaussian elimination loop and exact Phase 5 row operations. Record complete before/after matrices and cumulative swap sign. A missing pivot guarantees zero determinant, but finish the trailing block so U really is triangular. |
| New [cofactorExpansion.js](./src/math/cofactorExpansion.js) | Delete a row and column, multiply entry × checkerboard sign × child determinant, then sum. Expand along the chosen line or maximize zeros (rows first on ties). Skip branches with a zero coefficient. The base cases are a single entry and ad − bc. |
| New [permutations.js](./src/math/permutations.js) | Build permutations one unused column at a time and undo the choice before trying the next. Count pairs of positions i < j for which the columns are reversed. Store the entries, inversion pairs, product and signed contribution. |
| New [calculator page](./src/pages/DeterminantCalculator.jsx), [examples](./src/data/determinantExamples.js), [elimination view](./src/components/DeterminantElimination.jsx), [term views](./src/components/DeterminantTerms.jsx), [styles](./src/styles/determinant.css); updated [router](./src/App.jsx) | Shared editable grid, exact result and clipboard, classification, comparisons, sign tracker, expandable minors and paginated selectable permutations. Input changes invalidate prior results. |
| New [StepControls](./src/components/StepControls.jsx); updated [SystemWalkthrough](./src/components/SystemWalkthrough.jsx) and [RrefSolution](./src/components/RrefSolution.jsx) | Share first/previous/next/last, restart and show-all controls. Reuse highlighting without suggesting that determinant elimination prefers unit pivots. |
| New [determinant tests](./src/tests/determinant.test.js) and [screenshot](./docs/screenshots/determinant-calculator.png); updated [README](./README.md) and this log | Regression matrices, determinant laws, handoff and test results. No new dependencies. |

### Formulas and worked checks

- **Elimination:** to clear entry t with pivot p, add k = −t/p times the pivot row. Replacement preserves the determinant; each interchange reverses its sign; scaling by k would multiply it by k, so we do not scale. With s interchanges, $\det(A)=(-1)^s\prod_i u_{ii}$. The exam matrix takes ten replacements, zero swaps and diagonal entries 1, −5, 31/5, −3/31, 256/3. Their product ends −31 → 3 → **256**. In contrast, [0, 2; 3, 4] needs one swap: the triangular product is 6, so the original determinant is **−6**.
- **Cofactors:** along row i, $\det(A)=\sum_j a_{ij}(-1)^{i+j}\det(M_{ij})$; for a fixed column sum over i instead. The fractional example gives (1/2)(1/5) − (1/3)(1/4) = 1/10 − 1/12 = **1/60**.
- **Leibniz:** $\det(A)=\sum_\sigma(-1)^{\mathrm{inv}(\sigma)}\prod_i a_{i,\sigma(i)}$. In the sparse exam matrix, only the one-based column sequence (5, 1, 2, 4, 3) survives. Five inversions give a minus sign; 4 × 2 × 4 × 3 × 2 = 192, hence **−192**.
- **Cost:** elimination updates a shrinking block per pivot, about O(n³) arithmetic operations. Dense cofactor expansion branches factorially but can skip zeros. Signed permutation expansion always visits n! terms, with additional work for each product and its inversions. Counts are different units, not measured runtimes.

**Verification:** 53 previous-phase focused tests passed. All 63 new determinant cases and all **268 tests** passed; production build passed. No lint script is configured. The exam regression checks all ten row choices/multipliers and every final triangular entry. Tests replay independent snapshots, check multiple swaps, transpose/product/scaling and row-operation laws, and cover orders 1–5, 10 × 10 elimination, rectangular rejection, decimals, fractions, singular and triangular cases. Browser checks solved all seven examples with each method (21 runs) and compared results. No browser console or runtime errors were reported during those runs.

**Manual review checklist**

- Load the elimination exam; check the tenth step in elementary notation: E₅₄(−127/3). Compare all three exact answers. Try the required-swap example and watch the sign tracker.
- Expand the 5 × 5 example along a column, move between signs and entries, and open a nonzero minor. Try automatic line selection on a sparse matrix.
- For the permutation exam, move to the next table page, show all 120 terms, then hide zero products: one term and five selected entries remain. Inspect its inversion pairs.
- Toggle formats on 1/60 and copy: display may round, clipboard stays exact. Try randomize, clear, invalid 1/0, both themes and 10 × 10 on mobile. A 390px preview showed no page overflow for a 100-cell input or the permutation table.

**Limits and handoff:** elimination supports 1–10; cofactor and permutation walkthroughs stop at 5, where 5! = 120. Base cases are shown directly. Inputs use the existing integer/fixed-decimal/fraction syntax, up to 132 characters per entry; blanks mean zero. Decimal display rounds to six places as needed. Drafts are not persistent history. Phase 9 can reuse the result's exact determinant and invertibility flag; no inverse calculation was added. Student approved Phase 7; AI assisted Phase 8 coding, testing, browser checks, documentation and screenshot. No student implementation is claimed.

### Five defense questions

1. **Why multiply the diagonal only after triangularization?** Every nonidentity permutation selects at least one entry below the diagonal of an upper triangular matrix. Its product vanishes; only the diagonal product survives.
2. **Why do swaps change the sign but replacements do not?** The determinant alternates in its rows, so interchanging two reverses orientation. By linearity in a row, adding k times another row adds a term with two identical rows; that term is zero.
3. **What makes a good line for cofactor expansion?** Many zeros. Each zero entry cancels a whole term regardless of its minor, so skipping that branch saves work.
4. **What does inversion parity tell us?** An adjacent interchange changes the parity of the number of reversed pairs. Even parity gives +1 and odd parity −1, so the sign is determined without guessing.
5. **Does a zero on the original diagonal prove singularity?** No. Search below it first: a swap can provide a pivot. A zero on the *finished triangular diagonal* does prove singularity because its product vanishes.

**Student exercise:** add a test for the 3 × 3 reverse identity matrix. Predict its determinant by counting inversions and again by counting row interchanges. Share your test for review.

## Phase 7 — Gaussian elimination and linear systems

[Local solver](http://127.0.0.1:5173/systems) · [Actual comparison screenshot](./docs/screenshots/linear-system-solver.png). Choose equations or an augmented matrix, enter up to ten equations and ten variables, and solve with either method. Mode changes preserve drafts and solutions; mathematical edits invalidate results. Eight editable examples include a printing business: a row's coefficients are quantities, its RHS is an order total, and the unknowns are the two unit prices (PHP 70 and PHP 180 for the supplied orders).

### Implementation and source walkthrough

| Files | What to follow |
| --- | --- |
| New [LinearSystemSolver](./src/pages/LinearSystemSolver.jsx), [systemExamples](./src/data/systemExamples.js), [linearSystems.css](./src/styles/linearSystems.css); updated [MatrixDraft](./src/components/MatrixDraft.jsx), [router](./src/App.jsx), [About](./src/pages/WorkspacePages.jsx) | Equation labels change the presentation, not the underlying cells. The RHS keeps its own key when resizing. Inputs are parsed and validated before running a pure JavaScript solver. |
| Updated [rref.js](./src/math/rref.js); new [gaussianElimination.js](./src/math/gaussianElimination.js) | Both methods share pivot selection, rank classification, fraction operations, and individual Phase 5 row snapshots. Forward mode never scales a row; its target loop starts **below** the pivot. A final RHS pivot can order contradictory rows into augmented REF, but never represents a variable. Reduced mode retains the Phase 6 normalization and whole-column clearing. |
| New [linearSystemSolver.js](./src/math/linearSystemSolver.js) | Dispatch to Gaussian/back substitution or the existing RREF solver. Build a base point and one vector per free variable. Verify against the original equations; compare by testing affine containment in both directions, independently of parameter names. |
| New [SystemSolution](./src/components/SystemSolution.jsx), [SystemWalkthrough](./src/components/SystemWalkthrough.jsx), [systemNotation](./src/utils/systemNotation.js); updated [RrefSolution](./src/components/RrefSolution.jsx), [RrefSummary](./src/components/RrefSummary.jsx) | Reuse the Phase 6 row visualization, before/after matrices, notation switch, bracket matrices and classification display. The step cursor then advances through the actual back substitutions. Display formatting never changes arithmetic or the exact copied answer. |
| New [linearSystemSolver.test.js](./src/tests/linearSystemSolver.test.js), [screenshot](./docs/screenshots/linear-system-solver.png); updated [README](./README.md) and this log | Tests cover both methods, equations and directions, counts, forms, snapshots, errors, and comparison. No new dependencies. |

**Trace the beginner system.** With rows [2, 3 | 4] and [3, 2 | 7], the forward multiplier is −3/2. Replacing R2 gives [0, −5/2 | 1]. The last equation gives y = 1 ÷ (−5/2) = −2/5. In the first, 2x + 3(−2/5) = 4, so 2x = 26/5 and x = 13/5. Verification gives 26/5 − 6/5 = 4 and 39/5 − 4/5 = 7. Gaussian took one replacement and two substitutions. Gauss–Jordan took four elementary operations and no substitutions. The counts describe this input; they are not speed measurements.

**Rank and parameters.** For n variables, rank(A) < rank([A|b]) gives a contradiction 0 = c with c nonzero; stop before dividing. Equal ranks of n give a unique solution. Equal ranks less than n leave n − rank(A) independent free variables. Back substitution stores each unknown as an array [constant, coefficient of t₁, coefficient of t₂, …]. Subtract the known terms component by component, then divide all entries by the pivot. For x + 2y = 4, this gives (x,y) = (4,0) + t(−2,1). Check A(4,0) = b and A(−2,1) = 0. By linearity every t gives a solution; the free coordinate accounts for every possibility.

**Verification performed:** all 152 pre-existing tests passed before edits. All 53 focused Phase 7 tests and all 205 tests passed; production build passed. No lint command is configured. Browser checks solved and compared all eight examples with both methods, verified each solution or contradiction, switched input views both ways, checked missing constants and invalid fractions, copy, decimal/elementary display, step navigation and stale-result clearing. A random 10-equation, 10-variable input and its comparison fit a 390px mobile viewport without page overflow; checked tablet and desktop widths and both themes. No runtime or console errors were reported during the 16 example solves.

**Manual review checklist**

- Load Basic unique solution. Switch input views, change a constant, and switch back. Reload the example, solve, navigate through all three Gaussian steps, then open the verification for equation 2.
- Compare the REF and RREF matrices. Choose Gauss–Jordan directly; switch notation and fraction/decimal display. Try first, previous, next, last, restart, show/hide all, and copy.
- Load the underdetermined example. Verify its base point and direction separately. Load the contradiction example and check its contradictory row; back substitution must not run.
- Load the printing example and interpret the prices. Randomize, clear, enter a missing RHS or 1/0, resize, and try the two views on a narrow screen.

**Limits / handoff:** fixed-point decimals, integer fractions, up to 132 characters per entry and 64 digits per reduced input numerator/denominator. Intermediate arithmetic, verification, and copying remain exact. Display can round to six decimal places. This is a coefficient-field editor, not a free-text equation parser. Drafts and solutions are not persistent history. Student approved Phase 6; AI assisted Phase 7 implementation, tests, browser checks, documentation and screenshot. No student implementation is claimed. After separate approval, Phase 8 can reuse forward-elimination row operations for determinants; it has not been started.

### Five instructor defense questions

1. **Why does Gaussian elimination need back substitution?** REF has zeros below each pivot, but not necessarily above it, and pivots can have any nonzero value. Later variables still appear in earlier equations. RREF instead has a lone 1 in each pivot column.
2. **Why use k = −entry/pivot?** The target becomes entry + k × pivot = 0. Adding a multiple of another equation is reversible, so both methods preserve the solution set.
3. **Do more equations than variables guarantee no solution?** No. Several equations may describe the same constraint. Compare the two ranks: only a larger augmented rank proves inconsistency.
4. **Why verify direction vectors against zero rather than the RHS?** A direction is the difference between two solutions. Both map to b, so their difference maps to zero. The base point supplies b exactly once.
5. **How can different-looking parameterizations be equivalent?** They must describe the same points. The code tests each base point against the other family's defining equations and each direction against their homogeneous versions, in both directions. Matching a single point or parameter name is insufficient.

**Your implementation exercise:** add a focused test for x − y + z = 2. Predict a base point and two independent directions, then verify both methods and each homogeneous direction. Share your test for review.

## Phase 6 — Automatic RREF Calculator

Open the local [RREF Calculator](http://127.0.0.1:5173/rref). Load an example or enter a matrix, then choose **Calculate RREF**. A loaded example is an editable input, not a stored answer. [Screenshot: one replacement and its arithmetic](./docs/screenshots/rref-calculator.png).

### Source walkthrough

1. The new [calculator page](./src/pages/RrefCalculator.jsx) reads the existing matrix draft. Input, size and mode changes dismiss the old result. The [example data](./src/data/rrefExamples.js) contains only the eight starting matrices.
2. In the new [RREF engine](./src/math/rref.js), `calculateRREF` validates the full rectangular array and copies the input. The outer loop moves through columns, including the RHS when present. The number of pivots already found determines the next eligible row. `findPivotRow` searches **only** from that row down. Prefer the first +1; otherwise the first −1; otherwise the first nonzero. A +1 saves scaling and a −1 only needs a sign change. If none exists, skip the column, not the row.
3. Swap if necessary. `normalizePivot` scales a nonunit pivot by its reciprocal. `eliminatePivotColumn` visits targets from top to bottom and uses the existing multiplier **k = −entry / pivot**, so entry + k × pivot = 0. Finish the column before advancing. Skip zero targets. Each actual operation calls the [Phase 5 engine](./src/math/rowOperations.js), which records independent full matrices, affected rows, exact entry calculations, and both notations. The final matrix is checked with the existing [form detector](./src/math/matrixForms.js).
4. Rank is the number of pivots, not the number of operations. For an augmented system, `classifyReducedSystem` excludes the RHS from the variables. A pivot in the RHS means coefficient rank < augmented rank: a row says **0 = 1**. Otherwise every pivot variable is determined by the RHS minus the contributions of the free variables. Full coefficient column rank gives one solution; a non-pivot variable can take arbitrary real values, giving infinitely many. The pure function and structured equations are reusable in Phase 7.
5. The new [summary](./src/components/RrefSummary.jsx) renders bracket matrices, ranks and equations. The [walkthrough](./src/components/RrefSolution.jsx) uses a cursor into the recorded steps. Jumping, playing, switching notation or rounding the display never reruns elimination. At step 0 it shows the original matrix; **First step** selects the first operation; **Restart solution** returns to step 0.

**Worked checks.** For Beginner, scale R1 by 1/2 to obtain [1, 3/2 | 2]. Clear the 3 in R2 with multiplier −3: the second coefficient becomes 2 − 3(3/2) = −5/2, and the RHS becomes 7 − 3(2) = 1. Scale R2 by −2/5 and clear above it: the final RHS is [13/5, −2/5]. For [1, 2 | 4] and [2, 4 | 8] the second row vanishes, so x₂ = t and x₁ = 4 − 2t. Changing only the 8 to 9 instead leaves [0, 0 | 1]; full reduction clears the entries above that RHS pivot but cannot eliminate the contradiction.

**Other changed files.** The [router](./src/App.jsx) activates the existing route; [About](./src/pages/WorkspacePages.jsx) reflects its status. [MatrixDraft](./src/components/MatrixDraft.jsx) and its [input helpers](./src/utils/matrixInput.js) accept an optional pre-parsing length guard; other tools keep their prior behavior. [RowMatrix](./src/components/RowMatrix.jsx) labels the pivot and cleared entry in read-only snapshots. [MathLine](./src/components/MathLine.jsx) avoids re-typesetting unchanged notation on playback. [Shared colors](./src/styles/rowOperations.css) and [new RREF styling](./src/styles/rref.css) support both themes. New [RREF tests](./src/tests/rref.test.js); updated [README](./README.md) and this log. No new dependencies.

**Verification.** Before implementation: 33 focused Phase 5 tests, then all 108 existing tests passed. After implementation: 44 focused RREF tests, all **152 tests** and the production build passed. No lint script configured. Tests verify all eight examples, exact substitution for every unique test system, column-complete order, replay, snapshot independence, RREF invariants and idempotence, malformed inputs, and matrices through 10 × 10 plus RHS. In the browser, all eight examples calculated; both 5 × 5 examples needed 25 and 22 elementary operations respectively. Checked every step-navigation control, playback speed and pause, copy, labels, per-entry computations, standard/elementary notation, fraction/decimal, clearing stale output after invalid edits, both themes and a 110-cell mobile grid. No console or runtime error during the final fresh-page walkthrough.

**Manual review checklist**

- Load Beginner and predict the second step. Compare both complete matrices and expand the computations. Switch to elementary notation: the operation should be E₂₁(−3).
- Jump to a step, play/pause, restart, show/hide all, and copy. On mobile the grid and wide formulas should scroll inside their panels.
- Load each 5 × 5 example. Try the dependent, inconsistent, rectangular and zero examples; the zero matrix should have rank 0 and no steps.
- Edit a result-producing input to 1/0. The old answer must disappear; calculating must point to that cell. Change between light/dark and fraction/decimal without changing a solution.

**Limits and next step.** Drafts and walkthroughs are local to this page; they are not persistent calculation history. Decimal matrices/equations round to six places when necessary; operation notation, derivations and clipboard values remain exact. Blank cells mean zero. To keep interactive reductions bounded, each RREF draft entry accepts up to 132 characters and each reduced input numerator or denominator up to 64 digits. Intermediates are not rounded or truncated. Gaussian elimination with back substitution and the separate Linear System Solver are still planned. Student approved Phase 5; AI assisted with Phase 6 code, checks, screenshot and documentation. No student implementation is claimed.

### Five defense questions

1. **How does REF differ from RREF?** Both have a staircase of leading entries with zero rows last. In RREF each leading entry must also be 1 and the only nonzero in its column. This makes that variable's coefficient explicit and removes it from the other equations.
2. **Why are pivot choices and final answers different ideas?** Choosing a convenient +1 reduces arithmetic. Different valid sequences preserve the row space. In reduced form the pivot columns and the normalized basis rows are determined by that row space, so the RREF is unique even though the operation history is not.
3. **Why eliminate above as well as below before advancing?** The column must become a unit vector. The new pivot row has zeros in all earlier pivot columns, so adding a multiple of it cannot undo those finished columns.
4. **Does a missing pivot always mean infinitely many solutions?** No. First check consistency: a pivot in the RHS means no solution. Otherwise a non-pivot coefficient column represents a free variable. The number of free variables is the number of variables minus the coefficient rank.
5. **How do you know the walkthrough matches the computation?** The same pure row function produces the new matrix and its step record. Tests replay each operation and compare every snapshot, check RREF conditions independently, and substitute unique answers into the original equations.

**Student exercise:** add a regression case for [0, 1, 2 | 3] and [0, 2, 4 | 6]. Predict the pivot column, rank and two-parameter solution before running the focused tests. No student attempt has been recorded yet.

## Phase 5 — Elementary Row Operations

The new **Row Operations** route sits between Matrix Calculator and RREF Calculator. It supports manual operations on rectangular or square matrices (1–10 rows and 1–10 coefficient columns plus optional RHS). No automatic solver, persistent history, or determinant calculator was added.

| Source changes | Purpose |
| --- | --- |
| New [rowOperations.js](./src/math/rowOperations.js) | Validate operands and zero-based row indices; swap, scale, or replace; derive the signed multiplier. Every result includes the operation, indices, scalar, independent before/after matrices, affected rows, both notations, computations, explanation, and determinant factor. |
| New [matrixForms.js](./src/math/matrixForms.js), [rowSession.js](./src/utils/rowSession.js) | Classify without elimination; keep the original, optional cleared-history baseline, ordered steps, and applied-step count. |
| New [RowOperations](./src/pages/RowOperations.jsx), [RowWorkbench](./src/components/RowWorkbench.jsx), [RowMatrix](./src/components/RowMatrix.jsx), [RowHistory](./src/components/RowHistory.jsx), [workspace CSS](./src/styles/rowOperations.css) | Dynamic matrix setup, direct selection, live preview and helper, accessible labels and outlines, form badges/text, and chronological expandable steps. |
| Shared [MathLine](./src/components/MathLine.jsx) and [fractionTex](./src/utils/fractionTex.js); updated [MatrixSolution](./src/components/MatrixSolution.jsx) and [matrixOperations](./src/math/matrixOperations.js) | Reuse trusted KaTeX templates, exact fraction notation, and matrix validation without introducing a solver dependency. |
| Updated [router](./src/App.jsx), [tool definitions](./src/data/workspace.js), [About](./src/pages/WorkspacePages.jsx), [README](./README.md), this log, and [screenshots](./docs/screenshots/) | Register the route, preserve the active solution across in-app navigation, update project status and presentation captures. |
| New [rowOperations.test.js](./src/tests/rowOperations.test.js) | All five supplied examples plus signs, validation, history branching, matrix forms, augmented RHS handling, and snapshot independence. |

**Walkthrough:** The shared input reader converts text into exact fractions before starting. The row engine validates *before* recording anything. Swap exchanges two copied rows. Scaling multiplies each cell by the same nonzero rational. Replacement reads the original source and target, then writes only the target cells in the new matrix. The last column of an augmented system is treated like every other column during arithmetic. For example, replacing R3 by R3 − (4/5)R2 in the supplied five-column case produces [0, 0, 31/5, 1/5, 11/5].

**Why this preserves solutions:** swapping just reorders equations. Nonzero scaling can be reversed by dividing by the scalar. Adding a multiple of another equation can be reversed by subtracting the same multiple, since the source row stays unchanged. Zero scaling cannot be reversed: it erases an equation. These facts preserve the solution set even though the determinant of a square coefficient matrix may change.

**Review checklist:**

- Start the augmented matrix with rows [2, 3 | 4] and [3, 2 | 7]. Scale R1 by 1/2; add −3R1 to R2; scale R2 by −2/5; add −3/2 R2 to R1. Verify the coefficient block is identity and the RHS is [13/5, −2/5]. Expand the history to compare unchanged rows, individual computations, and determinant factors.
- Try Find Multiplier with pivot −5 and target −4. Verify −4/5, switch notation, apply it, and check the zero. Try a zero pivot, a target already zero, and zero or missing scaling factors. Invalid operations must not create steps.
- Undo and redo; undo then apply a different operation. Cancel a discard prompt. Clear history to retain the current matrix, reset to recover the original, or start a new input. Switch Fraction/Decimal and themes; inspect narrow-screen scrolling.

**Verification:** 75 baseline tests passed before changes; real browser input 0.125 simplified and added as 1/8. All 33 focused cases and all 108 tests passed; production build passed. No lint script is configured. Browser checks covered all three operations, the four-step augmented example, manual and assisted multipliers, visual and elementary notation, history and discard confirmations, theme/format changes, in-app navigation, and mobile width. CLI and browser checks are not a substitute for the student's review.

**Next phase, only after approval:** Phase 6 can select pivots left to right and call the same row engine for every individual change. Reuse the exact helper, complete step records, and RREF predicate; do not bypass snapshots or treat the predicate as a solver. Active solutions are kept in memory during in-app navigation, not saved across reload. The earlier KaTeX advisory remains separate. Student approved Phase 4; AI assisted with Phase 5 implementation, verification, and documentation. No student implementation is claimed.

## Phase 4 — Basic Matrix Operations

**Outcome:** all five operations in the Matrix Calculator use the approved exact fraction engine. The other four calculators remain input previews. No new runtime dependencies. Blank matrix entries retain Phase 3’s zero convention; a blank scalar is rejected, while an explicit scalar of zero is valid.

| Phase 4 source changes | Purpose |
| --- | --- |
| New: [matrixOperations.js](./src/math/matrixOperations.js), [matrixDisplay.js](./src/utils/matrixDisplay.js) | Validate shapes, compute exact entries and product terms, snapshot operands, format decimals and exact clipboard/draft values. |
| New: [MatrixCalculator.jsx](./src/pages/MatrixCalculator.jsx), [MatrixResult.jsx](./src/components/MatrixResult.jsx), [MatrixSolution.jsx](./src/components/MatrixSolution.jsx), [matrixCalculator.css](./src/styles/matrixCalculator.css) | Operation selector, input controls, interactive result cells, KaTeX explanations, and expandable rows. |
| Updated: [App.jsx](./src/App.jsx), [CalculatorLayout.jsx](./src/components/CalculatorLayout.jsx), [MatrixDraft.jsx](./src/components/MatrixDraft.jsx), [WorkspacePages.jsx](./src/pages/WorkspacePages.jsx) | Route the working calculator separately, retain the other calculator layouts, and reuse Phase 3 input validation and keyboard behavior. |
| New: [matrixOperations.test.js](./src/tests/matrixOperations.test.js). Updated: [README](./README.md), this log, [calculator screenshot](./docs/screenshots/matrix-calculator.png) | Property tests, examples, documentation and actual browser capture. |

**Algorithm walkthrough:** In the math module, a matrix is an array of rows; each row is an array of exact numerator/denominator pairs. JavaScript indices start at 0, so `a[1][0]` is mathematical entry $A_{21}$. The dimension validator checks nonempty rectangular inputs with valid fractions, then checks matching shapes for addition/subtraction or matching inner dimensions for multiplication. Corresponding-entry operations reuse fraction addition/subtraction; scaling calls fraction multiplication for each entry. Transpose reads source position `[j][i]` for result position `[i][j]`. For matrix multiplication the outer loops choose result row and column; the inner loop multiplies and sums matching factors, keeping each product for inspection. For example, row [3,4] paired with column [5,7] yields 15 + 28 = 43.

**React walkthrough:** Calculate parses the visible drafts and stores one solution object. Its exact result drives the buttons in MatrixResult. Selecting a button stores a row/column pair; the editor uses that pair to highlight A’s contributing row and B’s contributing column (or the single source entry for transpose). MatrixSolution reads the saved original operands and terms, not new values from the input fields. Edits, resizing, randomization, swaps, and reuse dismiss old results.

**Review checklist:**

- Reproduce the addition, subtraction, product, scaling, and rectangular transpose examples. Select an off-diagonal product or transpose entry and trace the highlighted source cells.
- Expand the solution and a row, then hide it. Toggle decimal view for a repeating fraction, copy it, and reuse the result as A: the input must still be exact.
- Try invalid text, a zero denominator, a missing scalar, and incompatible dimensions. Then clear, randomize, swap operands, and change operation or size. Old answers must not remain.
- Try mobile and desktop, both themes, and a 10 × 10 product. Wide matrices and equations scroll inside their panels.

**Checks completed:** all 37 Phase 3 baseline tests passed before edits; browser normalized 0.125 to 1/8. All 38 focused Phase 4 tests and all 75 tests passed. Production build passed; no lint script is configured. Browser checks exercised the controls above, including system-page isolation, 100 selectable output cells at 360px, and no page overflow or runtime errors in the final calculation flows.

**Limitations and next step:** inputs and results are session drafts, not history. Decimal view is rounded to six places; steps/copy/reuse retain exact values. If clipboard access is denied, the exact TSV is available to select manually. The earlier KaTeX advisory remains a separate dependency task. User approved Phase 3; AI assisted Phase 4 implementation and verification. No student implementation is claimed. Once separately approved, Phase 5 will introduce row swaps, nonzero row scaling, and row replacement with independent before/after matrices; none is implemented here.

## Phase 3 — Fraction arithmetic and dynamic matrix input

- [Exact arithmetic](./src/math/fractions.js) parses integer, decimal, and fraction text without floating point. Euclid’s algorithm reduces the numerator and denominator; the denominator stays positive. All four arithmetic operations return new reduced values. Zero denominators and division by zero are rejected.
- [Matrix input helpers](./src/utils/matrixInput.js) convert the visible grid to a matrix of exact fractions. Invalid input produces coordinate-specific errors, not a partially valid matrix. Blanks mean zero. The shared editor keeps text editable, normalizes valid values on blur, and supports arrow keys, Tab, Enter, and rectangular spreadsheet paste. System constants stay in their own column when dimensions change.
- Verification: started with a clean local main tracking origin/main and rechecked Phase 2 randomize/clear in the browser. Focused Vitest run: 30 fraction cases passed. Full suite: 37 cases passed. Production build passed. Browser checks covered decimal reduction, zero denominator feedback, keyboard movement, successful and rejected paste, resizing an augmented matrix, clearing errors, scalar validation, and the still-disabled Calculate button.
- Limitations: inputs are local drafts, not saved calculations. Decimal entry supports fixed-point notation, not scientific notation. Pasting will not silently grow or truncate the selected shape. The solution format switch remains reserved for future outputs.
- Contribution record: AI-assisted implementation and verification; no student implementation is claimed. Student exercise: add a test for `-2/3 ÷ -4/9`, predict its canonical result, then run the focused suite. After review, wait for explicit approval before committing, pushing, or beginning Phase 4 (basic matrix operations).

## Run and check the preview

Node.js 22.23.5, npm and Git are already available on the development machine. From the project folder, run `npm install`, then `npm run dev` (use `npm.cmd` if PowerShell blocks the npm script). Open http://127.0.0.1:5173/. Stop the server with Ctrl+C in its terminal.

- [package.json](./package.json) defines the dev and build commands; [package-lock.json](./package-lock.json) records resolved versions. React and React DOM render the page; Vite and its React plugin provide the development server and build. A local Git repository was initialized; installed dependencies and build output are ignored.
- [index.html](./index.html) sets the initial theme and provides the root element. [src/main.jsx](./src/main.jsx) mounts [App](./src/App.jsx), which now maps URLs to pages.
- Folder guide: [components](./src/components), [pages](./src/pages), and [styles](./src/styles) are for the interface; [math](./src/math) is for browser-independent algorithms; [tests](./src/tests) is for checking them. [data](./src/data), [utils](./src/utils), [public](./public), and [docs](./docs) are reserved for examples, shared helpers, static assets, and documentation. Empty folders contain only Git placeholders.
- Checks completed: Phase 0 live reload passed originally. On recheck the server had stopped; restarting restored the old page and its Vite client (HTTP 200). After migration the same browser URL rendered the React title and description, and `npm run build` succeeded. No math tests are applicable yet. npm reported a blocked esbuild install script; no permission change was needed for the verified dev server or build.
- Known setup issue: the sandboxed npm install could not verify the registry certificate. Installation succeeded using the system certificate store. No project-wide TLS override was added.

## Exam requirements and scope

The course brief was reviewed locally; the original academic document is not distributed with the public source. The group must design, develop and present a working linear algebra application with appropriate inputs, outputs, and a clear interface. Each member should contribute and explain their work. Acknowledge external resources, libraries and AI assistance.

Submit organized, accessible source code with dependencies and a short execution guide, plus a PDF containing: title page (members and course), introduction, objectives, mathematical concepts, methodology, demonstration with actual screenshots of inputs and outputs, at least two explained sample computations, conclusion, and references.

**Due Sunday, December 20, 2026.** One member, preferably the leader, submits an accessible cloud-folder link through Google Classroom. Other members must not click **Turn in** or submit a copy; their Missing status is intentional. Incorrect submission can cost points.

Rubric: mathematical accuracy and understanding 25; functionality 20; application and creativity 20; code quality and organization 15; documentation 20. Phase 0 establishes the plan, not evidence that these points have been earned.

## Roadmap and proposed schedule

Dates are targets, not authorization to combine phases. Implement and verify one phase at a time. Protect December 19 for documentation rather than adding unfinished features.

| Date | Target and acceptance check |
| --- | --- |
| Dec 13 | Phase 0: requirements and preview. Confirm scope and proposed responsibilities with the group. |
| Dec 14 | Phases 1–3 in sequence: React/Vite structure, minimal navigation, then validated exact fractions and matrix input. Check that 0.5 and 1/2 represent the same value. |
| Dec 15 | Phases 4–5: basic matrix operations, then elementary row operations. Check dimension rules and that a new operation cannot change an earlier matrix. |
| Dec 16 | Phase 6: Gauss–Jordan RREF. Trace one example by hand, including a row swap, then compare both supplied RREF cases. |
| Dec 17 | Phase 7: Gaussian elimination and system classification. Verify a unique solution by substitution; also demonstrate inconsistent and underdetermined cases. |
| Dec 18 | Phases 8–10 in sequence if on track: determinant with swap sign, inverse with identity check, and step playback. If behind, prioritize a readable step view for the working solver and freeze scope with the group. |
| Dec 19 | Phases 14–15: focused regressions, full tests, clean-install rehearsal, real screenshots, two worked examples, PDF, run guide and presentation rehearsal. |
| Dec 20 | Buffer for corrections. Check the cloud link as a viewer; designated member submits once. |

**Submission priority:** a reliable, explainable solver with exact arithmetic, validated input, visible row operations, classification and at least one practical demonstration (e.g., deriving printing costs from two orders). Build toward Phases 0–10. If the schedule slips, agree on scope cuts before dropping core tools; a correct, documented solver meets the exam more directly than several incomplete calculators. Phases 11–13 (practice, the full set of interactive scenarios, history and in-app PDF export), themes and animation are enhancements. In-app PDF export is optional for the deadline; the written project PDF is mandatory.

## Proposed design and learning tasks

- **Data flow:** React matrix input → validated numerator/denominator pairs → pure JavaScript math functions → result plus independent step snapshots → React step viewer. Keep parsing and math outside components so Vitest can test them without a browser.
- **Math discussed, not implemented:** elementary row operations preserve a system's solution set. Gaussian elimination produces echelon form for back substitution; Gauss–Jordan also clears above pivots to reach RREF. Row swaps change a determinant's sign; an inverse can be checked by multiplying back to identity.
- **Primary risks:** rounding invalidates zero-pivot decisions (use reduced fractions); reusing mutable rows corrupts history (copy each snapshot); treating a free variable as inconsistency gives the wrong solution type (test these separately). Check the supplied expected answers independently before using them as regression tests.
- **Tools:** keep the existing Node/npm, Git, VS Code and browser. Add React and Vitest when their phases begin; add Router, KaTeX, Lucide React and jsPDF only when a feature needs them. No backend or database is planned.
- **Suggested responsibilities, not recorded contributions:** math implementer traces algorithms; independent verifier derives expected answers; UI developer connects input to step views; documentation/demo lead collects evidence and coordinates the submission. Combine roles for smaller groups. Each member should trace one problem and explain their own work.
- **Contributions to date:** no student names or completed member contributions supplied. AI assistance: exam review, planning, preview setup and verification. Record actual member work and references as development proceeds.

**Phase 1 learning and contributions:** a matrix can be represented as an array of rows: `[[2, 3], [4, 5]]` has two rows and two columns. Its dimensions do not depend on whether React is displaying it. This is why math functions will live outside the UI. AI assistance: React/Vite initialization and verification. Student: confirmed completion and approved Phase 0; no further group contributions reported.

## Phase 2 — interface and navigation

The dashboard, five calculator interfaces, practice, applications (three scenarios), history, about, and 404 pages share one responsive layout. Desktop navigation collapses; mobile navigation uses a modal drawer. The theme is stored locally and applied before React renders. Inter and KaTeX fonts are served locally.

**What works:** navigation and deep links; theme persistence; selecting a method or operation; editing, resizing, randomizing, and clearing draft matrices; selecting the future result format. **What does not calculate yet:** all five Calculate buttons are intentionally disabled and explain their implementation phase. Inputs are strings: accepting the text `1/2` does not evaluate or validate the fraction. History is intentionally empty.

### Changed files and folder structure

| Location | Phase 2 files | Responsibility |
| --- | --- | --- |
| Project root (modified) | [index.html](./index.html), [package.json](./package.json), [package-lock.json](./package-lock.json), this log | Initial theme, favicon link, dependencies, progress |
| [public](./public) (created asset) | [matrixmind.svg](./public/matrixmind.svg) | Matrix-tile favicon |
| [src](./src) (modified) | [App.jsx](./src/App.jsx) | React Router routes; load the dashboard and its math renderer on demand |
| [src/data](./src/data) (new) | [workspace.js](./src/data/workspace.js) | Tool paths, descriptions, formulas, phases, and scenarios |
| [src/components](./src/components) (new) | [MainLayout](./src/components/MainLayout.jsx), [Sidebar](./src/components/Sidebar.jsx), [Navbar](./src/components/Navbar.jsx), [Brand](./src/components/Brand.jsx), [ThemeToggle](./src/components/ThemeToggle.jsx) | Persistent shell, navigation, and theme |
| [src/components](./src/components) (new) | [CalculatorCard](./src/components/CalculatorCard.jsx), [BasisIllustration](./src/components/BasisIllustration.jsx), [ScenarioCards](./src/components/ScenarioCards.jsx), [PageIntro](./src/components/PageIntro.jsx) | Dashboard previews, coordinate illustration, and page headers |
| [src/components](./src/components) (new) | [CalculatorLayout](./src/components/CalculatorLayout.jsx), [MatrixDraft](./src/components/MatrixDraft.jsx), [Button](./src/components/Button.jsx), [EmptyState](./src/components/EmptyState.jsx) | Input controls and results placeholders |
| [src/pages](./src/pages) (new) | [Dashboard](./src/pages/Dashboard.jsx), [WorkspacePages](./src/pages/WorkspacePages.jsx) | Dashboard, learning, scenarios, history, about, and missing routes |
| [src/styles](./src/styles) (new) | [theme.css](./src/styles/theme.css), [layout.css](./src/styles/layout.css), [pages.css](./src/styles/pages.css) | Palette and typography; shell and drawer; cards, forms, and responsive grids |

**Math covered:** addition needs equal shapes; multiplication needs matching inner dimensions; the determinant and inverse interfaces accept square matrices. A linear system with m equations and n variables has an m × (n + 1) augmented matrix: the last column is the right-hand side, not another unknown. KaTeX typesets examples; it does not solve them.

**Review checklist** (start with `npm run dev`):

- Open each sidebar destination, the six tool cards, and the three application scenarios; try Back, refresh a nested URL, and open an unknown path.
- Collapse and expand the desktop sidebar. On mobile open the hamburger, select a page, and try closing with Escape.
- Switch themes and refresh; confirm the chosen theme remains and controls are readable.
- Choose multiplication: a 3 × 4 left matrix and a right matrix with five columns should produce a 4 × 5 right input grid. Try square-only tools and a 10-equation, 10-variable system on mobile.
- Edit, randomize, and clear cells; toggle Fraction/Decimal. No button should invent a numerical solution or history item.

**Verification:** checked sidebar and dashboard links, active navigation, deep links and 404 recovery, drawer closing, collapsed labels, refresh persistence, draft controls, and disabled Calculate. Checked widths 320, 390, 768, 1024 and 1440; the 110-cell mobile augmented matrix scrolls internally. Inspected desktop light and mobile dark previews. No existing automated tests or test script; browser checks are the current verification, not mathematical regression tests.

The final production build passed with separate app and dashboard bundles. The final browser smoke check rendered six KaTeX cards, opened a calculator, and returned to the dashboard without console or page errors.

**Contributions:** the student confirmed Phase 1 completion and later approved the Phase 2 UI. AI assistance: interface implementation, verification, public documentation, screenshots, and repository preparation. No additional group work is claimed.

## Historical public repository handoff (Phase 2)

- Published [Gensai88/MatrixMind](https://github.com/Gensai88/MatrixMind) on public `main`. The requested initialization commit is `be08e65`. Anonymous access, the rendered README, five screenshot URLs, and the 44-file tree were verified. A separate fresh public clone passed `npm ci` and `npm run build`. Git uses the Windows certificate store for this checkout; TLS verification remains enabled.
- Dependency audit: one [low-severity KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7), no moderate/high/critical findings at publication. The dashboard renders developer-defined formulas, not user-entered TeX. Review a patched KaTeX release (0.18.2 or later) and retest the formula cards in a separate dependency change; no package versions were changed for publication.
- [README](./README.md): public setup, mathematical foundations, actual features, screenshots, roadmap, and contribution workflow. [AGENTS.md](./AGENTS.md) preserves the one-phase workflow and requires both documents to stay in sync.
- Direct runtime dependencies: React/React DOM 19.3.1, React Router DOM 7.18.7, KaTeX 0.16.47, Lucide React 0.577.0, and Inter via Fontsource 5.3.2. Development: Vite 7.3.8 and its React plugin 5.2.0. No backend, required environment variables, test runner, or solver library.
- Verification at handoff: installed dependency tree inspected; development URL returned HTTP 200; dashboard, calculator controls, and theme were exercised for the five [screenshots](./docs/screenshots/); production build passed. No automated tests or test script exist yet. The public repository is source code, not a hosted website.
- Known limitations: inputs are unvalidated strings; drafts and format choice are temporary. No calculation, saved history, export, or automated math verification exists. The historical certificate issue above is machine-specific; normal installation does not require disabling certificate checks.
- Next session: read this log and [AGENTS.md](./AGENTS.md), check the working tree, and recheck the approved interface before starting **only Phase 3**. Begin with normalizing a numerator and nonzero denominator by their greatest common divisor. Let the student implement part of the logic, then verify negative signs, zero, decimals, equivalent fractions, and invalid input. Leave matrix operations and elimination for later phases.
