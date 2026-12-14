import { applyRowOperation, rowWorkspaceShape } from '../math/rowOperations.js';

export function startSession(matrix, augmented = false) {
  rowWorkspaceShape(matrix, augmented);
  return { original: structuredClone(matrix), augmented, baseline: null, steps: [], cursor: 0 };
}

export function currentMatrix(session) {
  if (session.cursor) return session.steps[session.cursor - 1].updated;
  return session.baseline ?? session.original;
}

export function appendOperation(session, operation) {
  const step = applyRowOperation(currentMatrix(session), operation, session.augmented);
  const steps = [...session.steps.slice(0, session.cursor), step];
  return { ...session, steps, cursor: steps.length };
}

export function undo(session) { return { ...session, cursor: Math.max(0, session.cursor - 1) }; }
export function redo(session) { return { ...session, cursor: Math.min(session.steps.length, session.cursor + 1) }; }
export function resetSession(session) { return { ...session, baseline: null, steps: [], cursor: 0 }; }
export function clearHistory(session) {
  return { ...session, baseline: structuredClone(currentMatrix(session)), steps: [], cursor: 0 };
}
