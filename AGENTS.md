# Working on MatrixMind

MatrixMind is a MATH 018 educational project. Follow the student's latest instructions, the approved roadmap, and the current handoff in [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md). Keep the public repository usable without private course documents.

## One phase at a time

- Read the phase status first. Work only on the requested phase; do not advance automatically. Stop after verification, summarize briefly, and wait for student approval.
- Optimize for a limited Codex allowance: inspect only relevant files, avoid rereading unchanged material and unnecessary debugging loops, and reuse working components and dependencies rather than rewriting them.
- Teach the mathematics and programming behind the change. Give the student a meaningful implementation exercise, review their attempt when provided, and include short comprehension questions. Do not invent student contributions or learning experiences.

## Implementation and verification

- Keep React UI in `src/components` and `src/pages`, shared tool data in `src/data`, and CSS variables and styles in `src/styles`. Preserve responsive navigation, keyboard access, and both themes.
- Implement mathematical algorithms manually as pure JavaScript in `src/math`. Use exact rational arithmetic, validate inputs and dimensions, and keep independent snapshots for every elementary operation. KaTeX displays notation; do not substitute a library solver for the student's algorithms.
- Follow the approved left-to-right pivot procedure. Finish each RREF pivot column before advancing. Do not compute or display fictitious solutions in unimplemented tools.
- Run focused checks first, then existing automated tests and the production build. For UI changes, inspect the running page. Report what was actually checked; a build is not a mathematical accuracy test.

## Documentation, Git, and handoff

- **After every completed phase, update both [README.md](README.md) and [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md).** Distinguish working features from planned ones. Record verification, limitations, actual contributions and AI assistance, and the next phase awaiting approval.
- Keep screenshots representative of the actual UI. Do not publish examination files, credentials, private notes, personal IDE settings, or unapproved personal information. Keep the dependency lockfile tracked.
- Review staged changes before committing. Do not rewrite history, force push, or publish additional work without authorization.
