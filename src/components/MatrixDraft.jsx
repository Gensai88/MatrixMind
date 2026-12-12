import { useState } from 'react';

export const sizes = Array.from({ length: 10 }, (_, index) => index + 1);
export function Dimension({ label, value, onChange }) {
  return <label className="field">{label}<select value={value} onChange={e => onChange(Number(e.target.value))}>
    {sizes.map(n => <option key={n}>{n}</option>)}</select></label>;
}
/* Drafts are text, not parsed fractions. Keep them separate from future math logic. */
export function useDraft() {
  const [cells, setCells] = useState({});
  function edit(row, col, value) {
    setCells(previous => ({ ...previous, [row + ':' + col]: value }));
  }
  function randomize(rows, cols, augmented = false) {
    const draft = {};
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const key = augmented && col === cols - 1 ? 'rhs' : col;
        draft[row + ':' + key] = String(Math.floor(Math.random() * 19) - 9);
      }
    }
    setCells(draft);
  }
  return { cells, edit, randomize, clear: () => setCells({}) };
}
export default function MatrixDraft({ label, rows, cols, draft, augmented = false }) {
  return <fieldset className="matrix-field"><legend>{label}</legend>
    <div className="matrix-scroll"><div className="matrix-brackets" style={{ '--cols': cols }}>
      {Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) =>
        <input key={row + ':' + col} aria-label={label + ', row ' + (row + 1) + ', column ' + (col + 1)}
          className={augmented && col === cols - 1 ? 'constant' : ''} autoComplete="off" placeholder="0"
          value={draft.cells[row + ':' + (augmented && col === cols - 1 ? 'rhs' : col)] ?? ''}
          onChange={e => draft.edit(row, augmented && col === cols - 1 ? 'rhs' : col, e.target.value)} />))}
    </div></div>
  </fieldset>;
}
