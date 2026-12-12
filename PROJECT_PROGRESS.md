# MatrixMind — project progress

**December 13, 2026 · Phases 0, 1, and 2 complete and approved.** This handoff covers public repository preparation only. Next development phase: **Phase 3 — Fraction Arithmetic and Matrix Input**, after the student requests it. No solver or exact fraction algorithm is implemented.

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

## Public repository handoff

- Published [Gensai88/MatrixMind](https://github.com/Gensai88/MatrixMind) on public `main`. The requested initialization commit is `be08e65`. Anonymous access, the rendered README, five screenshot URLs, and the 44-file tree were verified. A separate fresh public clone passed `npm ci` and `npm run build`. Git uses the Windows certificate store for this checkout; TLS verification remains enabled.
- Dependency audit: one [low-severity KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7), no moderate/high/critical findings at publication. The dashboard renders developer-defined formulas, not user-entered TeX. Review a patched KaTeX release (0.18.2 or later) and retest the formula cards in a separate dependency change; no package versions were changed for publication.
- [README](./README.md): public setup, mathematical foundations, actual features, screenshots, roadmap, and contribution workflow. [AGENTS.md](./AGENTS.md) preserves the one-phase workflow and requires both documents to stay in sync.
- Direct runtime dependencies: React/React DOM 19.3.1, React Router DOM 7.18.7, KaTeX 0.16.47, Lucide React 0.577.0, and Inter via Fontsource 5.3.2. Development: Vite 7.3.8 and its React plugin 5.2.0. No backend, required environment variables, test runner, or solver library.
- Verification at handoff: installed dependency tree inspected; development URL returned HTTP 200; dashboard, calculator controls, and theme were exercised for the five [screenshots](./docs/screenshots/); production build passed. No automated tests or test script exist yet. The public repository is source code, not a hosted website.
- Known limitations: inputs are unvalidated strings; drafts and format choice are temporary. No calculation, saved history, export, or automated math verification exists. The historical certificate issue above is machine-specific; normal installation does not require disabling certificate checks.
- Next session: read this log and [AGENTS.md](./AGENTS.md), check the working tree, and recheck the approved interface before starting **only Phase 3**. Begin with normalizing a numerator and nonzero denominator by their greatest common divisor. Let the student implement part of the logic, then verify negative signs, zero, decimals, equivalent fractions, and invalid input. Leave matrix operations and elimination for later phases.
