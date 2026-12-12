# MatrixMind

**Interactive Linear Algebra Learning and Visualization System**

![React 19](https://img.shields.io/badge/React-19-087ea4) ![Vite 7](https://img.shields.io/badge/Vite-7-646cff) ![React Router 7](https://img.shields.io/badge/React_Router-7-ca4245) ![KaTeX](https://img.shields.io/badge/math_typesetting-KaTeX-297a50)

MatrixMind is a MATH 018 student project about the reasoning behind a matrix calculation, not just its final answer. **The Phase 2 release is an interface preview:** explore the tools, change matrix dimensions, and edit inputs. Numerical solving, validation, and solution playback are not implemented yet.

![MatrixMind dashboard with six tool cards and mathematical previews](docs/screenshots/dashboard.png)

## Contents

[About](#about-the-project) · [Objectives](#objectives) · [Features](#feature-status) · [Stack](#technology-stack) · [How it works](#how-it-works) · [Mathematics](#mathematical-foundation) · [Screenshots](#screenshots) · [Structure](#project-structure) · [Setup](#installation-and-setup) · [Commands](#available-commands) · [Testing](#testing) · [Roadmap](#development-roadmap) · [Contributing](#contributing) · [Authors](#authors-and-contributors) · [Acknowledgments](#acknowledgments) · [License](#license)

## About the project

A student reducing a matrix on paper can get the right answer without knowing which operation made it possible—or get stuck without knowing where the first mistake occurred. MatrixMind is being developed for **MATH 018 — Linear Algebra** to make that process visible. The current interface separates the input, final solution, and intermediate steps. Later phases will connect those panels to hand-written JavaScript algorithms. It is intended for students studying matrix methods, classmates practicing row operations, and instructors demonstrating a worked example.

## Objectives

- Connect mathematical notation to the shape of an input: for example, multiplying a 3 × 4 matrix by a 4 × 5 matrix requires matching inner dimensions.
- Eventually show one justified operation and one independent matrix snapshot per step, preserving exact fractions until a decimal display is requested.
- Keep algorithms independent of React so they can be checked against hand calculations and tested without a browser.

## Feature status

| Area | Status | What that means today |
| --- | --- | --- |
| Dashboard and navigation | Completed | Six clickable KaTeX tool cards; grouped, collapsible sidebar with active links and collapsed tooltips; mobile drawer; breadcrumbs, deep links, and a 404 recovery page. |
| Responsive interface and theme | Completed | Light and dark themes, locally served Inter font, keyboard focus styles, skip link, reduced-motion support, and a theme preference that survives refresh. Large matrices scroll inside their input panel. |
| Calculator interfaces | Completed | Five individual routes. Edit, resize (1–10), randomize, and clear drafts. The basic tool changes inputs for addition, subtraction, multiplication, scalar multiplication, and transpose. Determinant and inverse inputs stay square; the systems tool separates equation and variable counts and offers two methods. |
| Calculator workflow | In Progress | Input and output layouts are connected to the UI, **not to a solver**. Fraction/Decimal changes the selected format only. Calculate is disabled and identifies its implementation phase. Drafts do not persist on reload. |
| Learning and information pages | Completed | Practice introduction; printing costs, hardware sales, and geometric transformation scenario pages; history and recent-calculations empty states; About. |
| Numerical algorithms and learning activities | Planned | Exact parsing, actual results and steps, practice scoring, interactive scenarios, saved history, and solution PDF export. |

## Technology stack

Versions below are the direct packages in the lockfile for this release.

| Technology | Category | Version | Why it is used |
| --- | --- | --- | --- |
| JavaScript / JSX | Language | ES modules | Express component behavior, route definitions, and editable drafts in one language. |
| HTML / CSS | Document and styling | Web standards | Semantic controls, responsive layouts, and shared theme variables without a UI framework. |
| React / React DOM | UI and browser rendering | 19.3.1 | Render reusable calculator panels and update them as the user changes inputs. |
| Vite / @vitejs/plugin-react | Development and build | 7.3.8 / 5.2.0 | Serve the local app with live updates and build production assets. |
| React Router DOM | Routing | 7.18.7 | Give each tool its own URL while keeping the navigation shell mounted. |
| KaTeX | Math typesetting | 0.16.47 | Render the dashboard's formula previews; it is not a solver. |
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
    G -. planned .-> J[Parse and validate exact fractions]
    J -. planned .-> K[Pure JavaScript matrix algorithm]
    K -. planned .-> L[Render answer and operation snapshots]
```

## Mathematical foundation

These are the **intended algorithms**, not results produced by the current preview.

| Concept | Rule and interpretation |
| --- | --- |
| Matrix | $A=(a_{ij})$ has $m$ rows and $n$ columns. Entry $a_{ij}$ is in row $i$, column $j$. |
| Addition | $(A+B)_{ij}=a_{ij}+b_{ij}$ requires the two matrices to have the same dimensions. |
| Multiplication | $(AB)_{ij}=\sum_{k=1}^{n} a_{ik}b_{kj}$ combines row $i$ of an $m\times n$ matrix with column $j$ of an $n\times p$ matrix. |
| Elementary row operations | Swap rows, scale a row by a nonzero number, or add a multiple of one row to another. Applied to an augmented system, these operations preserve its solution set. |
| Gaussian elimination | Clear entries **below** successive pivots to obtain echelon form. For a uniquely solvable system, finish with back substitution. |
| Gauss–Jordan elimination and RREF | Work left to right. Prefer an available pivot of 1; otherwise select a nonzero pivot. Swap if needed, normalize to 1, then clear **both above and below** it before moving to the next column. Skip columns with no eligible pivot. In RREF the pivots move rightward down the rows and all zero rows are at the bottom. |
| Determinant | For square $A$, triangularize using only row replacements and swaps. If $s$ row swaps are performed, $\det(A)=(-1)^s\prod_i u_{ii}$, where $U$ is the triangular matrix. A missing pivot signals singularity. |
| Inverse | For invertible square $A$, reducing $[A\mid I]$ gives $[I\mid A^{-1}]$. Check by multiplying $AA^{-1}=I$. A singular matrix has no inverse. |

**Worked example (by hand).** For $x+y=5$ and $x+2y=8$, subtract the first equation from the second. This gives $y=3$. Then clear the entry **above** the second pivot by subtracting the new second row from the first:

$$
\left[\begin{array}{cc|c}1&1&5\\1&2&8\end{array}\right]
\xrightarrow{R_2\leftarrow R_2-R_1}
\left[\begin{array}{cc|c}1&1&5\\0&1&3\end{array}\right]
\xrightarrow{R_1\leftarrow R_1-R_2}
\left[\begin{array}{cc|c}1&0&2\\0&1&3\end{array}\right].
$$

The solution is $(x,y)=(2,3)$: both $2+3=5$ and $2+2(3)=8$ hold. The future step viewer should make each of those two operations inspectable.

## Screenshots

All five images are actual Phase 2 browser captures. The [dashboard](docs/screenshots/dashboard.png) is shown at the top. The disabled Calculate button below is intentional.

![Matrix calculator with editable input and empty result panels](docs/screenshots/matrix-calculator.png)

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
│   ├── components/      Shared shell, input grids, cards, and controls
│   ├── data/            Tool, navigation, and scenario definitions
│   ├── pages/           Dashboard and other workspace pages
│   ├── styles/          Theme, layout, and page stylesheets
│   ├── math/            Reserved for standalone algorithms
│   ├── tests/           Reserved for future automated tests
│   ├── utils/           Reserved for shared helpers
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

Use **Node.js 22.12 or later in the 22.x line** and npm (normally bundled with Node). This release was checked on Node 22.23.5 and npm 12.2.0; the project does not pin an npm version. Use Git if cloning; downloading and extracting the GitHub source ZIP does not require Git. No credentials or environment file are needed to run the app.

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
| `npm exec -- vite preview` | Optionally serve a production build locally; open the URL printed by Vite. This is a Vite command, not a project npm script. |

The only project scripts are **dev** and **build**. No test or lint script is configured.

## Testing

No automated tests exist in this release. To reproduce the interface checks, start the dev server, navigate from a dashboard card, use browser Back, toggle dark mode and refresh, then try the mobile drawer. On the systems page select 10 equations and 10 variables: the grid should have 10 rows and 11 columns, and scroll inside its panel. The [phase log](PROJECT_PROGRESS.md) records the broader verification checklist.

Future mathematical tests belong in `src/tests/`. Start with fraction simplification, invalid inputs and division by zero. For elimination, compare individual row snapshots with hand computations and verify solutions by substitution; for inverses, multiply back to identity. Include rectangular, singular, and inconsistent cases. Vitest is planned, not installed.

## Development roadmap

- [x] Phase 0 — Requirements Analysis and Planning
- [x] Phase 1 — Project Initialization
- [x] Phase 2 — User Interface and Navigation
- [ ] Phase 3 — Fraction Arithmetic and Matrix Input
- [ ] Phase 4 — Basic Matrix Operations
- [ ] Phase 5 — Elementary Row Operations
- [ ] Phase 6 — RREF Algorithm
- [ ] Phase 7 — Gaussian Elimination and Linear Systems
- [ ] Phase 8 — Determinant Calculator
- [ ] Phase 9 — Matrix Inverse Calculator
- [ ] Phase 10 — Step-by-Step Visualization
- [ ] Phase 11 — Interactive Practice Mode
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
