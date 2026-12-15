# MatrixMind

**Interactive Linear Algebra Learning and Visualization System**

![React 19](https://img.shields.io/badge/React-19-087ea4) ![Vite 7](https://img.shields.io/badge/Vite-7-646cff) ![React Router 7](https://img.shields.io/badge/React_Router-7-ca4245) ![KaTeX](https://img.shields.io/badge/math_typesetting-KaTeX-297a50)

MatrixMind is a browser-based MATH 018 project for solving linear algebra problems and practicing them independently. Enter integers, decimals or fractions, compare exact solutions, replay operations, or test your reasoning in a practice session. **Phases 0–11 are complete and approved.** Phases 12–15 remain pending.

**[Live demo · MatrixMind on Vercel](https://matrix-mind-two.vercel.app/)** · [Try Practice Mode](https://matrix-mind-two.vercel.app/practice) · [Replay a worked RREF example](https://matrix-mind-two.vercel.app/rref)

![MatrixMind dashboard with mathematical tool previews and a Row Operations link](docs/screenshots/dashboard.png)

## Contents

[About](#about-the-project) · [Objectives](#objectives) · [Features](#feature-status) · [Stack](#technology-stack) · [How it works](#how-it-works) · [Mathematics](#mathematical-foundation) · [Screenshots](#screenshots) · [Structure](#project-structure) · [Setup](#installation-and-setup) · [Commands](#available-commands) · [Testing](#testing) · [Limits](#known-limitations) · [Roadmap](#development-roadmap) · [Contributing](#contributing) · [Authors](#authors-and-contributors) · [Acknowledgments](#acknowledgments) · [License](#license)

## About the project

A student multiplying matrices on paper can get one wrong entry without knowing which pair of factors caused it. MatrixMind is being developed for **MATH 018 — Linear Algebra** to make that process visible. The Matrix Calculator separates inputs, answers, and per-cell computations; the manual and automatic row tools show what changes and why.

## Objectives

- Connect mathematical notation to the shape of an input: for example, multiplying a 3 × 4 matrix by a 4 × 5 matrix requires matching inner dimensions.
- Show one justified operation and independent matrix snapshots per step, preserving exact fractions even when decimal display is requested.
- Keep algorithms independent of React so they can be checked against hand calculations and tested without a browser.

## Feature status

| Area | Status | What that means today |
| --- | --- | --- |
| Dashboard and navigation | Completed | Seven clickable KaTeX tool cards; grouped, collapsible sidebar with active links and collapsed tooltips; mobile drawer; breadcrumbs, deep links, and a 404 recovery page. |
| Responsive interface and theme | Completed | Light and dark themes, locally served Inter font, keyboard focus styles, skip link, reduced-motion support, and a theme preference that survives refresh. Large matrices scroll inside their input panel. |
| Calculator interfaces | Completed | Five individual routes. Edit, resize (1–10), randomize, and clear drafts. The basic tool changes inputs for addition, subtraction, multiplication, scalar multiplication, and transpose. Determinant and inverse inputs stay square; the systems tool separates equation and variable counts and offers two methods. |
| Matrix Calculator | Completed | Add, subtract, multiply, scale, or transpose. Inspect any output cell or expand a row of computations. Swap operands, copy exact tab-separated results, or reuse the result as A. Editing inputs dismisses stale results. |
| Automatic RREF Calculator | Completed | Eight editable examples, pivot selection, exact row operations, replay, rank and pivot positions. Augmented systems produce a unique solution, a parameterization, or a contradiction. |
| Linear System Solver | Completed | Two synchronized input views, both elimination methods, exact back substitution, parametric vector solutions, substitution checks, and side-by-side comparison. |
| Determinant Calculator | Completed | Triangularize up to 10 × 10; expand cofactors or inspect signed permutations up to 5 × 5. Track row signs, explore minors, filter zero terms and compare the exact results. |
| Matrix Inverse Calculator | Completed | Reduce [A \| I] up to 10 × 20 or inspect the adjugate through order 5. Compare exact inverses, check the reciprocal determinant, and inspect either identity product cell by cell. |
| Manual Row Operations | Completed | Swap, scale, or add a row multiple on up to 10 × 10 coefficients plus an optional RHS. Choose rows directly, preview two notation styles, find an exact elimination multiplier, inspect forms, and undo/redo with complete snapshots. |
| Exact fractions and dynamic input | Completed | All calculator grids and the scalar field validate integers, finite decimal strings, and integer ratios. Valid entries simplify on blur; blank matrix cells represent zero except that the Linear System Solver requires each RHS explicitly. Use arrows or Tab to navigate, Enter/Shift+Enter to move down/up, or paste a tab/newline spreadsheet block into the selected cell. Invalid, ragged, or oversized blocks are rejected without a partial paste. Resize first if more cells are needed. |
| Interactive visualization | Completed | Six workspaces share animated, before-and-after, and written solutions with playback, timelines and classroom presentation controls. |
| Interactive Practice Mode | Completed | Seeded questions, exact grading, manual RREF/REF, hints, four game modes, local progress, resume and solution replay. |
| Other learning and information pages | Interface only | Printing costs, hardware sales, and geometric transformation scenario pages; history and recent-calculations empty states; About. |
| Later tools and activities | Planned | Interactive real-world applications, persistent calculator history, and PDF export. |

## Technology stack

Versions below are the direct packages in the lockfile for this release.

| Technology | Category | Version | Why it is used |
| --- | --- | --- | --- |
| JavaScript / JSX | Language | ES modules | Express component behavior, route definitions, and editable drafts in one language. |
| HTML / CSS | Document and styling | Web standards | Semantic controls, responsive layouts, and shared theme variables without a UI framework. |
| React / React DOM | UI and browser rendering | 19.3.1 | Render reusable calculator panels and update them as the user changes inputs. |
| Vite / @vitejs/plugin-react | Development and build | 7.3.8 / 5.2.0 | Serve the local app with live updates and build production assets. |
| Vitest | Development and testing | 4.1.12 | Run the eight mathematical and input regression suites without a browser. |
| React Router DOM | Routing | 7.18.7 | Give each tool its own URL while keeping the navigation shell mounted. |
| KaTeX | Math typesetting | 0.16.47 | Render formula previews and exact per-cell computations; it is not a solver. |
| Lucide React | Icons | 0.577.0 | Supply consistent navigation and control icons. |
| @fontsource-variable/inter | Typography | 5.3.2 | Bundle the Inter variable font without a runtime font service. |
| Browser LocalStorage | Preferences | Browser API | Remember the selected theme on this browser and origin. No backend or account is required. |

## How it works

The HTML entry reads the saved theme before the first render. React mounts the application, and the router matches the browser URL to a page inside a shared layout. The sidebar and dashboard read the same tool definitions. Parents pass descriptions, dimensions, and callbacks to child components; local React state holds editable cell strings. Selecting a tool does not run any mathematics.

```mermaid
flowchart TD
    A[Open a MatrixMind URL] --> B[Apply saved theme and mount React]
    B --> C[Router and shared navigation]
    C --> D[Dashboard with KaTeX previews]
    D --> E[Calculator page]
    C --> E
    C --> F[Learning, history, and information pages]
    E --> G[React state: dimensions and draft strings]
    C --> H[Theme toggle]
    H --> I[LocalStorage preference]
    G --> J[Parse and validate exact fractions]
    J --> K[Five basic operations in JavaScript]
    K --> L[Render result and inspect exact cell computations]
    J --> M[Manual row operation and exact snapshots]
    M --> N[Inspect forms, before and after, undo or redo]
    J --> O[Automatic pivot selection and RREF solving]
    O --> P[Replay complete snapshots and inspect pivots]
    J --> Q[Gaussian or Gauss–Jordan system solver]
    Q --> R[Classify and verify against the original equations]
    J --> S[Triangular, cofactor or permutation determinant]
    J --> T[Block reduction or adjugate inverse]
    T --> U[Check both identity products and reciprocal determinant]
```

## Mathematical foundation

**Implemented:** [fractions.js](src/math/fractions.js) stores a rational as two JavaScript `BigInt` integers. For example, parsing `-0.125` produces the ratio −125/1000 directly from the digits. Dividing both integers by their greatest common divisor, 125, yields −1/8. The denominator is always positive and zero is always 0/1. Addition, subtraction, multiplication, and division return new reduced fractions. Division by zero is rejected. No conversion through floating point is needed.

**Implemented matrix operations:** [matrixOperations.js](src/math/matrixOperations.js) checks shapes and calculates each output entry. Addition and subtraction pair matching positions: $C_{ij}=A_{ij}\pm B_{ij}$. Scaling applies one number everywhere: $C_{ij}=kA_{ij}$. Transpose exchanges coordinates: $C_{ij}=A_{ji}$. Multiplication uses the row–column sum below. The elimination, determinant, and inverse calculators reuse these exact operations.

| Concept | Rule and interpretation |
| --- | --- |
| Matrix | $A=(a_{ij})$ has $m$ rows and $n$ columns. Entry $a_{ij}$ is in row $i$, column $j$. |
| Addition | $(A+B)_{ij}=a_{ij}+b_{ij}$ requires the two matrices to have the same dimensions. |
| Multiplication | $(AB)_{ij}=\sum_{k=1}^{n} a_{ik}b_{kj}$ combines row $i$ of an $m\times n$ matrix with column $j$ of an $n\times p$ matrix. |
| Elementary row operations | Swap rows, scale a row by a nonzero number, or add a multiple of one row to another. Applied to an augmented system, these operations preserve its solution set. |
| Gaussian elimination | Clear entries **below** successive pivots to obtain echelon form. For a uniquely solvable system, finish with back substitution. |
| Gauss–Jordan elimination and RREF | Work left to right. Prefer an available pivot of 1; otherwise select a nonzero pivot. Swap if needed, normalize to 1, then clear **both above and below** it before moving to the next column. Skip columns with no eligible pivot. In RREF the pivots move rightward down the rows and all zero rows are at the bottom. |
| Determinant | For square $A$, triangularize using only row replacements and swaps. If $s$ row swaps are performed, $\det(A)=(-1)^s\prod_i u_{ii}$, where $U$ is the triangular matrix. A missing pivot signals singularity. |
| Inverse | Reduce $[A\mid I]$ using pivots only from the left, or compute $A^{-1}=C^T/\det(A)$ using cofactors. Check both $AA^{-1}=I$ and $A^{-1}A=I$. A singular matrix has no inverse. |

**Try a working calculation.** Select Multiplication. Use rows `1, 2` and `3, 4` for A, and `5, 6` and `7, 8` for B. The result is $\left[\begin{smallmatrix}19&22\\43&50\end{smallmatrix}\right]$. Select the bottom-left cell: $C_{21}=3\times5+4\times7=15+28=43$. Swapping A and B changes that cell to $7\times1+8\times3=31$. Matrix multiplication is not generally commutative.

Decimal view rounds results to at most six places and marks inexact displays with ≈. Explanations, clipboard values, and reused inputs remain exact: for example, $1/3$ is displayed as ≈ 0.333333 but copied as `1/3`.

**Elimination example (by hand or in the RREF Calculator).** For $x+y=5$ and $x+2y=8$, subtract the first equation from the second. This gives $y=3$. Then clear the entry **above** the second pivot by subtracting the new second row from the first:

$$
\left[\begin{array}{cc|c}1&1&5\\1&2&8\end{array}\right]
\xrightarrow{R_2\leftarrow R_2-R_1}
\left[\begin{array}{cc|c}1&1&5\\0&1&3\end{array}\right]
\xrightarrow{R_1\leftarrow R_1-R_2}
\left[\begin{array}{cc|c}1&0&2\\0&1&3\end{array}\right].
$$

The solution is $(x,y)=(2,3)$: both $2+3=5$ and $2+2(3)=8$ hold. Enter the steps yourself in **Row Operations**, or compare with the automatic walkthrough.

### Manual row operations

| Action | Standard notation | Elementary notation | Determinant effect (square coefficient matrix) |
| --- | --- | --- | --- |
| Interchange two different rows | $R_i\leftrightarrow R_j$ | $E_{ij}$ | Multiply by −1 |
| Scale the entire row, including its RHS | $R_i\leftarrow kR_i$, $k\ne0$ | $E_i(k)$ | Multiply by $k$ |
| Add a multiple of a different source row | $R_i\leftarrow R_i+kR_j$ | $E_{ij}(k)$ | No change |

To eliminate target entry $t$ using a nonzero pivot $p$ in the same column, solve $t+kp=0$: **$k=-t/p$**. For $p=-5$ and $t=-4$, the multiplier is $-4/5$, not $4/5$: $-4+(-4/5)(-5)=0$. Find Multiplier previews the arithmetic; applying it is a separate choice. Zero pivots are rejected, and a target already equal to zero needs no elimination.

Start with your matrix, select an operation, and choose source/target rows in the selectors or directly in the table. In the helper, clicking an entry also selects its column. Display can be decimal, but previews, stored values, and element computations stay exact. Expand any applied step for both full matrices. Undo moves back, redo moves forward, and applying a different step after undo replaces the redo branch after confirmation. **Clear solution history** keeps the current values; **Reset to original** restores the starting matrix.

Form detection does not solve the matrix. REF requires zero rows last and successive leading entries further right. RREF also requires every leading entry to be 1 and all other entries in each pivot column to be zero. Identity and triangular forms are tested only for square arrays. In augmented mode the full matrix and its coefficient block are classified separately.

## Interactive Practice Mode (Phase 11)

Open **Practice Mode** in the Learning menu. Choose a topic, difficulty and mode, then **Start Practice**. Topics cover addition, subtraction, multiplication, scalar multiplication, transpose, elementary row operations, RREF, Gaussian elimination, linear systems, determinants and inverses. **Mixed Practice** draws from all eleven.

| Mode | How it works |
| --- | --- |
| Guided | Open-ended practice with immediate feedback, unlimited progressive hints and optional worked solutions. |
| Challenge | 5, 10, 15 or 20 questions; three hint requests shared across the set. |
| Timed | Generate further questions until the 5, 10, 15 or 30 minute deadline. Time continues across refresh and background tabs. |
| Exam | Select topics, question count, difficulty and optionally a time limit. Navigate, flag and edit drafts; grading and solution review unlock only after submission or expiry. |

**Easy** uses small 1–2 dimensional inputs; **Medium** uses 2–3 with signs and simple fractions; **Hard** uses 3–5 and can include dependent rows, singular inverses, inconsistent systems and free variables. Inputs are generated from seeds; answers come from the existing calculators, not from an answer bank. For matrix answers, enter all entries, including zero. Equivalent decimals and fractions are accepted exactly; no numerical tolerance is used.

In RREF practice, use the manual row workspace or enter the final matrix. **Check current progress** is unpenalized. For Gaussian elimination, reach REF before solving upward. For infinite systems, you may additionally submit a point and independent direction vectors. After a session, **Review Answers** compares your submission with the exact result; the solution player can replay the suggested path and any recorded manual path.

**Scoring:** Easy/Medium/Hard start at 100/200/300 points. Hint levels 1/2/3 deduct 10%/15%/25% of base points per request; further hints stay at level 3. A wrong submission deducts 10%; an invalid practice draft or an immediate duplicate submission does not. Revealing earns zero, and scores never go negative. Time and the number of valid row operations do not reduce points. Submission accuracy counts correct and incorrect graded submissions, not time or hints; the results distinguish incorrect submissions from questions still incorrect at the end.

**Persistence:** Session seeds, drafts, row operations, hint use, flags, deadlines, results and preferences are saved in this browser’s LocalStorage. Resume an unfinished session, review a previous one, or confirm a reset from the dashboard. Storage is separate from calculator history and visualization preferences. There is no account, cross-device sync or proctored exam service. Blocked/full storage leaves practice usable for the current tab but may prevent restoration.

[Practice dashboard screenshot](docs/screenshots/practice-mode.png) · [Guided RREF workspace screenshot](docs/screenshots/practice-session.png)

## Using the solution player (Phase 10)

Calculate a result in any calculator, or start a manual row workspace and apply an operation. In **Solution player**, choose **Animated**, **Before and after**, or **Complete written solution**. The timeline groups operations by output row, pivot column, substitution, determinant term or inverse stage. Select a step directly or drag **Solution progress**. A step can be an observation (such as a skipped column), not necessarily a row operation.

- **Play / Pause / Resume** control the current step. **Restart** plays from the beginning. First, previous, next and last stop playback at the chosen step. At **1×**, a step lasts about 2.5 seconds; choose **0.25× to 3×**. Leaving the page, editing the calculation, or hiding the tab stops playback.
- Read the matrix labels as well as the colors. A dashed outline marks changed row entries. For multiplication, watch the running sum before a result cell is revealed. For an adjugate, select a matrix entry to inspect its minor. Decimal display affects matrix entries only; derivations remain exact.
- **Enter presentation mode** enlarges the player and removes the surrounding navigation. **Space** plays/pauses, **← / →** step, **Home / End** jump, and **Esc** exits. Editable controls retain their own keyboard behavior. The optional **Browser fullscreen** button hides browser chrome on supported hosts; the classroom view works without that permission.
- **Visualization settings** save animation, highlighting, explanations, detailed work, row notation and fraction/decimal preferences locally, along with speed and layout. Reduced-motion settings take precedence. Written solutions are paginated, not truncated; even zero terms remain available.

![Classroom view showing a row replacement before and after, with the exact multiplier and clickable pivot timeline](docs/screenshots/solution-player.png)

## Screenshots

![Original matrix and inverse with both independently verified identity products and selectable dot products](docs/screenshots/inverse-calculator.png)

![Three methods agree on determinant 256, with the original and upper triangular matrices shown below](docs/screenshots/determinant-calculator.png)

![Linear System Solver comparing a Gaussian echelon matrix with the Gauss–Jordan reduced matrix for the same solution](docs/screenshots/linear-system-solver.png)

![RREF walkthrough clearing a target entry, including the unchanged source row and exact element computations](docs/screenshots/rref-calculator.png)

The dashboard, sidebar, and manual workspace are Phase 5 captures. The calculator shows Phase 4 multiplication; the mobile and dark dashboard captures illustrate the earlier Phase 2 layout.

![Manual row workspace showing source R2, target R3 and an exact elimination multiplier of negative four fifths](docs/screenshots/row-operations.png)

![Matrix Calculator highlighting the first row of A and first column of B to explain why the selected entry is 19](docs/screenshots/matrix-calculator.png)

| Sidebar navigation | Mobile dashboard |
| --- | --- |
| ![Expanded sidebar showing all tools](docs/screenshots/sidebar-navigation.png) | ![Single-column dashboard with mobile menu](docs/screenshots/dashboard-mobile.png) |

![Dashboard in dark mode](docs/screenshots/dashboard-dark.png)

## Project structure

Public project layout (generated output and empty-directory placeholders omitted):

```text
MatrixMind/
├── docs/screenshots/     Actual application captures
├── public/matrixmind.svg  Favicon
├── src/
│   ├── components/      Shared shell, grids, solutions, row workbench, and history
│   ├── data/            Navigation, scenarios and editable calculator examples
│   ├── pages/           Dashboard, five calculators, manual row workspace and information pages
│   ├── styles/          Theme, layout, and page stylesheets
│   ├── math/            Exact fractions, matrix/row operations, RREF, systems, determinants and inverses
│   ├── practice/        Problem generation, exact grading, hints, sessions and local storage
│   ├── tests/           Ten Vitest suites covering mathematics, inputs, visualization and practice
│   ├── utils/           Matrix input/output, fraction notation, manual session state
│   ├── App.jsx          Route definitions
│   └── main.jsx         React entry point
├── .gitignore
├── AGENTS.md            Contributor instructions for coding agents
├── index.html           HTML entry and initial theme
├── package.json         Dependencies and available commands
├── package-lock.json    Resolved dependency versions
├── PROJECT_PROGRESS.md  Phase history and handoff
├── README.md
└── vite.config.js
```

## Installation and setup

Use **Node.js 22.12 or later in the 22.x line** and npm (normally bundled with Node). The Phase 9 release was verified on Node 22.23.5 and npm 12.2.0; the project does not pin an npm version. Use Git if cloning; downloading and extracting the GitHub source ZIP does not require Git. No credentials or environment file are needed to run the app.

```sh
git clone https://github.com/Gensai88/MatrixMind.git
cd MatrixMind
npm ci
npm run dev
```

Open **http://127.0.0.1:5173/** and leave the terminal running. Stop the server with **Ctrl+C**. If using the ZIP, start in the extracted folder containing `package.json`. If PowerShell blocks the npm script, use `npm.cmd ci` and `npm.cmd run dev`. The dev script requests port 5173 explicitly; stop an older preview if the port is occupied.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the exact locked dependency tree for a fresh checkout. |
| `npm install` | Install dependencies during development; review lockfile changes if dependencies change. |
| `npm run dev` | Start the loopback development server with live updates. |
| `npm run build` | Generate the production site in the ignored `dist/` directory. |
| `npm test` | Run all ten Vitest suites once. Focus on practice with `npm test -- src/tests/practice.test.js`. |
| `npm run preview` | Serve the production build locally; open the URL printed by Vite. |

No lint script is configured.

## Testing

**Approved Phases 10–11 release:** 407 tests passed, 0 failed across 10 suites, including 89 focused visualization and practice tests. The production build passed. No lint command is configured. Coverage includes keyboard shortcuts after a focused playback button becomes disabled.

**Phase 11 local verification:** 51 focused practice tests passed, including eight seeds for every mathematical topic/difficulty combination. **406 tests passed, 0 failed across 10 suites**; the production build passed. An isolated local production browser exercised all eleven topics, Mixed Practice, all game modes, answer review, exam resume and timed expiry. No browser runtime, console or HTTP errors were observed in that run.

**Phase 10 local verification:** 37 focused visualization tests passed; **355 tests passed, 0 failed across 9 suites**. The production build passed. Local browser checks covered all six workspaces, playback, written and comparison layouts, keyboard presentation, theme and setting restoration, input invalidation and responsive sizing. No new runtime dependency or hosting change was needed.

**Phase 9 release verification:** 318 tests passed, 0 failed across 8 suites. The production build passed. Browser smoke checks exercised dashboard navigation and theme persistence, exact matrix input and addition, a manual row scaling, automatic RREF, system verification and method comparison, the 5 × 5 determinant example, and two-sided inverse verification. No browser console errors were observed during those checks.

| Suites | What they verify |
| --- | --- |
| Fractions and matrix input | Rational normalization, exact arithmetic, invalid inputs, paste bounds and RHS preservation |
| Basic matrix and elementary row operations | Products and dot products, transpose, row multipliers, snapshot independence, history and form checks |
| RREF and linear systems | Left-to-right pivots, replay, rank, contradictions, free variables, substitution and method equivalence |
| Determinants and inverses | Algebraic properties, examination examples, cofactor/permutation signs, bounded pivot search and both identity products |

For worked examples, per-phase file inventories and manual checklists, see [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md).

## Known limitations

- Inputs support up to 10 rows and 10 coefficient columns, with an additional RHS for a system or a second square block for inversion. Cofactor, permutation and adjugate walkthroughs stop at order 5.
- Decimal view rounds to six places when necessary; comparisons, verification and copied results use exact fractions. Enter fixed-point decimals or integer ratios, not scientific notation or free-text equations.
- Calculator walkthroughs are session state, not saved calculation history. Practice records and presentation/theme preferences survive refresh when browser storage is available. Interactive real-world scenarios, persistent calculator history and PDF export are not implemented.
- The earlier publication recorded a [KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7). The renderer receives internal notation templates and validated numbers, not user-authored TeX. A dependency upgrade and retest remain separate work.

## Development roadmap

- [x] Phase 0 — Requirements Analysis and Planning
- [x] Phase 1 — Project Initialization
- [x] Phase 2 — User Interface and Navigation
- [x] Phase 3 — Fraction Arithmetic and Matrix Input (approved)
- [x] Phase 4 — Basic Matrix Operations (approved)
- [x] Phase 5 — Elementary Row Operations (approved)
- [x] Phase 6 — RREF Algorithm (approved)
- [x] Phase 7 — Gaussian Elimination and Linear Systems (approved)
- [x] Phase 8 — Determinant Calculator (approved)
- [x] Phase 9 — Matrix Inverse Calculator
- [x] Phase 10 — Interactive Mathematical Visualization (approved)
- [x] Phase 11 — Interactive Practice Mode (approved)
- [ ] Phase 12 — Real-World Applications
- [ ] Phase 13 — Calculation History and PDF Export
- [ ] Phase 14 — Testing and Optimization
- [ ] Phase 15 — Documentation and Presentation Preparation

## Contributing

Authorized group members: clone the repository as shown above, start from an up-to-date main branch, and keep each change within the approved phase. For example:

```sh
git switch main
git pull --ff-only
git switch -c docs/clarify-setup
# Edit README.md, then review what changed.
git diff
git add README.md
git diff --cached
git commit -m "docs: clarify local setup"
git push -u origin docs/clarify-setup
```

Open a pull request on GitHub targeting **main**. Describe what changed, how it was checked, and what remains. At phase completion update this README and [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md). Never commit private academic materials, personal configuration, or credentials.

## Authors and contributors

| Role | Name |
| --- | --- |
| Developer | Michael Gensai R. Orbon |
| Additional group members | _To be added when confirmed_ |

**Course:** MATH 018 — Linear Algebra.

## Acknowledgments

The project follows the course programming brief. The UI uses [React](https://react.dev/), [React Router](https://reactrouter.com/), [Vite](https://vite.dev/), [KaTeX](https://katex.org/), [Lucide](https://lucide.dev/), and [Inter via Fontsource](https://fontsource.org/fonts/inter). These are the upstream project and documentation sites. OpenAI Codex assisted with planning, setup, interface implementation, verification, and documentation. The phase log distinguishes that assistance from reported student contributions.

## License

No open-source license has been selected for the project's original work. Third-party packages retain their respective licenses.
