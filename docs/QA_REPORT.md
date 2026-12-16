# MatrixMind — Phase 14 quality audit

Local checkout: `main` at `3f4cdf4` plus the approved, uncommitted Phase 12–13 changes. Audit started December 16, 2026. This initial audit preceded production approval. Isolated test records only.

Baseline: 471 prior tests; no lint script. The prior phase inspected 33 PDF pages. This report distinguishes new checks from earlier evidence. The initial npm audit request could not verify the registry certificate; no TLS verification was disabled.

## Production release checks

After student approval, Codex repeated the eight independent math comparisons, 72 focused tests and the full suite (479 passed, 0 failed in 13 suites). The production build passed with a size warning for the lazy PDF bundle (620.16 kB minified). Standalone ESLint 9 passed across source JS and JSX with no project config: duplicate keys/arguments, unreachable code, constant/function reassignment, unsafe finally and valid typeof checks.

The local production preview passed matrix addition, manual swap/undo/redo/save, the interactive workflows below and 224 route/viewport/theme checks with no document overflow or runtime errors. PDF preview links returned PDF data with the expected file signature. The print check exercised the browser callback, not a physical printer. The remaining sections preserve the original pre-approval audit.

## Audit checkpoints

- Independently reproduced two bad-record restore failures with fake IndexedDB: an out-of-range manual cursor and a non-string branch name both passed validation. Reject these inputs before entering the calculator; do not erase the original. Two red regressions first, then fix.
- The original local production build rendered 16 routes (including a 404) at seven requested viewport sizes in both themes: 224 checks, zero document-width overflows or console errors. Baseline dashboard JavaScript entry: 304,423 bytes uncompressed. The unused generic calculator fallback statically imported editor code onto every route; load it only if a future route uses it.
- Registry audit with the Windows system CA enabled: **1 low KaTeX advisory; 0 moderate/high/critical**. No automatic breaking upgrade. User labels render as text; KaTeX renders internal expressions. Git candidate filenames checked against private-file exclusions; samples and builds remain ignored.

## Mathematics: independent checks

The eight problems already have regression fixtures. In addition to running those tests, a separate integer-only audit calculated determinants using fraction-free Bareiss elimination, checked the three unique solutions using Cramer's rule, and multiplied the integer numerator of the inverse in both orders. This check used no application arithmetic to derive the expected answers.

| Exam problem | Expected | Application result / independent evidence |
| --- | --- | --- |
| 1 · RREF | (13/5, −2/5) | Exact match; coefficient determinant −5. |
| 2 · five unknowns A | (40, −29/3, −58/3, 76/3, −74/3) | Exact match; coefficient determinant −3. |
| 3 · five unknowns B | (1/4, −7/2, 3/2, 3/2, 3/4) | Exact match; coefficient determinant −8. |
| 4 · dense determinant | 256 | Elimination, cofactors, permutations and the independent integer calculation all returned 256. |
| 5 · sparse determinant | −192 | All three methods and the independent calculation returned −192. |
| 6 · inverse | [3/5, −7/10; −1/5, 2/5] | Both methods matched. Multiplying A and [6, −7; −2, 4] in either order gives 10I. |
| 7 · dependent equations | (4 − 2t, t) | Both methods returned particular (4,0), direction (−2,1); the second equation duplicates twice the first. |
| 8 · inconsistent equations | No solution | Both methods returned none: subtracting twice row 1 from row 2 gives 0 = 1. |

Other regression evidence: signed/zero/large rational arithmetic and division by zero; exact rectangular products and dimension failures; row swap, scale, replacement, elimination multipliers, immutable snapshots and undo/redo; skipping zero columns, pivot order/rank and REF vs RREF; over- and underdetermined systems, direction vectors and back substitution; determinant swap signs, inversion counts, minors/cofactors and singular inverses. Fraction and matrix suites include fixed expected results, not only round trips.

Printing returned ₱70 and ₱180. Gaming returned ₱306,000, ₱210,000, ₱315,000 and total ₱831,000. Inventory returned [17,14,28; 13,9,23; 22,18,32]. From (2,3), the three quarter turns returned (−3,2), (−2,−3), (3,−2). New direct coordinate tests distinguish X/Y reflection, uniform scaling and translation: (2,−3), (−2,3), (4,6), (5,4). Testing only that reflecting twice gives identity would **not** detect swapped axis labels.

## Findings and fixes

| Severity | Finding | Resolution and evidence |
| --- | --- | --- |
| High · restore | Damaged manual cursors, non-text business branch labels, and malformed polygon points or operation types could get through the history reader and break the destination editor. | Three isolated failing regressions reproduced bad reads. Reject unsupported payloads before routing; leave the original data and other records untouched. Valid saves still restore. |
| Medium · PDF layout | A dense 5×5 signed-permutation table reached into the page-number area in the native PDF rendering. DOM estimates and raster output did not always agree. | Fit each final page bitmap inside **both** printable dimensions, preserving aspect ratio. A regression checks a tall table and an ordinary page. |
| Medium · loading | Every page downloaded the generic calculator placeholder and editor dependencies although all current calculator routes have their own implementation. | Lazy-load the fallback. First entry JS fell from 304,423 to about 297,604 bytes (−2.2% uncompressed). PDF generation remains off the dashboard network path. |
| Low · code | Static inspection found an unused import in Geometry Studio. | Removed it. No solver, dependencies, public URL, or hosting settings changed. |

No wrong exam answer or loss of previously saved records was observed. A broken restore of malformed local data is classified high because it blocks that workflow; it does not imply that valid saves were damaged. No critical finding in the tested normal workflows. No lint command is configured; a Babel scope scan of source modules was used for top-level unused bindings, not represented as a lint pass.

## Final verification · December 16, 2026

Windows, Node 22.23.5, npm 12.2.0, Edge 159.0.4402.55 in disposable profiles, Vitest and Vite. No real history or practice data was cleared. Generated QA material stayed in the ignored temporary directory. Local production preview: [MatrixMind](http://127.0.0.1:4184/).

- **72/72** in the final focused application, worksheet and history run. **479 passed, 0 failed in all 13 suites** (471 existing plus eight new cases). Production build passed. No lint script. No environment secrets or credentials are required to build.
- **Practice:** eight seeds × eleven topics × three difficulties = 264 generated questions in the regression suite. Checked dimensions, deterministic generation, three hint levels, equivalent answers and applicable inverse/system verification. Session tests cover four modes, expiry, scoring, duplicate submissions, alternative manual paths, answer review and restoration. Real browser interactions covered Guided, Timed (including refresh/resume) and Exam; Challenge also produced a completed-session PDF.
- **UI:** checked 1920×1080, 1366×768, 1280×720, 1024×768, 768×1024, 390×844 and 360×800. Direct navigation to 16 routes including a missing page, with no document-width overflow in either theme. Inspected representative first views for all routes and the open dark mobile PDF dialog. The modal scrolls internally. No runtime or console errors in the final workflow runs.
- **State and playback:** exercised play/pause/resume/restart, boundaries, timeline, speed, notation, decimal display, presentation and keyboard exit. Clearing an input during playback removed the obsolete player. Fake-clock tests check that only one timer advances and that input edits pause playback. Geometry animate/pause/undo/redo/reset and business sample/reset controls passed.
- **History:** saved manual and automatic records, refreshed, restored, renamed, edited notes, searched literal angle brackets, favorited, removed one, bulk-deleted and cleared disposable records. Unit tests check date/category/operation filters, sorting, exact BigInt round-trip, corrupted payloads, and preservation of prior data on simulated quota failure. Dashboard recents were checked after deletion.
- **Release review:** Git candidates were checked for private document/credential filenames and common secret signatures (not a guarantee that no sensitive content exists). Local tooling, PDFs, environment files, build output and dependencies are ignored; lockfile tracked. Vercel still uses Vite, npm ci, dist and the existing SPA rewrite. Direct local production URLs rendered correctly; no change was published. During QA a browser run overlapped replacement of the local build directory and briefly received a 404. It passed on a stable build; no routing change was justified.

### End-to-end workflows

| Workflow | Browser result |
| --- | --- |
| RREF → playback → PDF → restore | Loaded the exact exam input, exercised playback and presentation controls, previewed/downloaded, restored the RHS and recalculated. Clearing during playback removed stale output. |
| Equations → both methods → compare and verify | Solved the same equations with Gaussian and Gauss–Jordan, opened verification and comparison for each. |
| Determinant → inverse → identity | Ran the determinant comparison and inverse verification views; independent math checks above supply the numerical evidence. |
| Practice → hints → submit → review | Guided session accepted typed answers, supplied a hint and opened completed review; active Exam had no worksheet export. |
| Application → edit → chart → PDF | Changed a gaming price from 30,000 to 31,000. Quezon City increased from ₱306,000 to ₱311,000 (five units); the chart and worksheet preview updated. |
| Timed practice → refresh → resume → submit | Reloaded the practice route, resumed, entered an answer and finished. Deadline and late-event grading separately passed fake-clock tests. |
| Theme → refresh | Theme survived reload; desktop sidebar collapse/expand and narrow-screen drawer navigation worked. |

### PDF stress tests and performance

Used the actual browser exporter, not mock PDF bytes. Generated and reopened **15 worksheets / 74 A4 pages** with the native Windows PDF engine. The five basic operations used 23 pages combined (including an 18-page 10×10 transpose); manual rows 1, advanced RREF 17, two-free-variable system 4, 5×5 permutation determinant 5, 10×20 inverse workspace 6, printing 3, gaming 5, inventory 4, geometry 2, completed practice 4. Portrait, landscape and automatic orientation were exercised; the large inverse and transpose automatically selected landscape.

Inspected each document’s first-page rendering and selected internal pages for brackets, RHS separators, fractions, negative signs, subscripts, repeated headers, final answers, chart bars and page numbers. Every final page rendered, had detectable body ink, and had no ink crossing the sampled footer clearance band. The corrected permutation page visibly separates its last row from its page number. Worksheet identification was fictional. The production dialog generated PDF content, downloaded the preview and invoked the print callback. A physical printer was not tested.

The cold dashboard JS resources totalled **572,043 → 565,601 bytes** decoded in this local browser (6,442 fewer bytes); this is a payload measurement, not a network latency claim. No PDF dependency was fetched on the initial dashboard. The final lazy export bundle is 620.16 kB (183.59 kB gzip), above Vite’s advisory threshold. Example final export times on this host: 1.1 s for small addition, 11.5 s for the 10×10 transpose, 12.2 s for long RREF. Native rendering, snapshot sizes and export times vary by input/device. No formal long-running memory or load test. Browser-origin storage quotas vary; no cross-device recovery. PDF bodies remain raster images, not searchable tagged math.

### Preliminary MATH 018 rubric — self-assessment, not an instructor grade

| Criterion | Estimate | Supporting evidence | Remaining weakness / recommended next step |
| --- | ---: | --- | --- |
| Mathematical accuracy and understanding | 24/25 | Exact arithmetic, eight independent exam checks, two-sided inverse checks and individual row snapshots | Automated correctness does not establish student understanding. Explain a free-variable direction and a determinant sign by hand. |
| Program functionality | 18/20 | Seven end-to-end workflows, storage failure handling, 479 tests and real exports | Test a second browser and a physical printout; acknowledge local-only persistence. |
| Application and creativity | 18/20 | Four editable applications, chart response to edited sales, coordinate animation and seeded practice | In the defense, connect one changed input to both the business interpretation and its matrix entry. |
| Code quality and organization | 13/15 | Pure math modules, lazy routes, isolated storage tests, cancellation and cleanup in playback/export | No configured linter; long worksheet renderer and heavy exports remain maintenance costs. |
| Project documentation | 15/20 | README, walkthroughs, screenshots, phase log and this evidence | Final submission document, group attribution, rehearsal and instructor-facing presentation are still Phase 15. |
| **Total** | **88/100** | Preliminary evidence-based estimate | Not a prediction or official grade. |

### Student verification before approval

1. Solve the first exam system by hand. Play its RREF steps, switch notation, then restore it from history.
2. Export the 5×5 permutation example including zero terms. Inspect the last row and page number on page 2 at print size.
3. Change the sales price by ₱1,000 and predict each branch’s change before looking at the chart.
4. Start timed practice in a disposable browser profile, refresh, submit and review. Switch theme and refresh again.
5. Try a second browser and physical A4 printout if available. Ask: Why does a nonzero determinant certify uniqueness? Why must a restored cursor index an existing snapshot? Why measure the rendered PDF image as well as the HTML layout?

**Decision:** ready for local student review and defense rehearsal; no deployment, commit or Phase 15 work performed. Latest production parity, assistive-technology certification, physical mobile devices and printing were not tested. Keep these limits separate from the passing local results.

## Resume checkpoint — final verification, December 16, 2026

The interruption occurred after the fixes and substantive audit, before the final handoff. No source files had changed since the recorded browser sweep. No source change, package installation or repeated visual audit was necessary.

- Fresh complete run: **479 passed, 0 failed, 13 suites**; production build passed again (7.07 s). No lint script. The on-demand PDF chunk-size warning remains.
- All six dashboard JavaScript assets matched the prior browser run by hashed filename and byte size; the PDF exporter retained its previously tested build hash. The local production preview returned HTTP 200 on direct access to `/history` and referenced the rebuilt entry. The 15 rendered samples still contain 74 pages. Earlier independent math, interactive workflow and visual checks apply to this build.
- Files changed on resumption: this report and the [progress log](../PROJECT_PROGRESS.md) only. The [README](../README.md) already described the verified local release. Nothing staged, committed, pushed or deployed.
- **Exact next task:** student review using the checklist above. No outstanding Phase 14 implementation work. A second browser and physical printout remain untested.
