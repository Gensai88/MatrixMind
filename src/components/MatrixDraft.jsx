import { useId, useState } from 'react';
import { formatFraction } from '../math/fractions.js';
import { cellKey, readCell, readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';

export const sizes = Array.from({ length: 10 }, (_, index) => index + 1);
export function Dimension({ label, value, onChange }) {
  return <label className="field">{label}<select value={value} onChange={e => onChange(Number(e.target.value))}>
    {sizes.map(n => <option key={n}>{n}</option>)}</select></label>;
}
// Keep the text editable while the student is midway through typing a fraction.
export function useDraft(onChange, initialCells = {}) {
  const [cells, setCells] = useState(initialCells);
  const [pasteError, setPasteError] = useState('');
  function update(patch) {
    onChange?.();
    setPasteError('');
    setCells(previous => ({ ...previous, ...patch }));
  }
  function randomize(rows, cols, augmented = false) {
    const draft = {};
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        draft[cellKey(row, col, cols, augmented)] = String(Math.floor(Math.random() * 19) - 9);
      }
    }
    replace(draft);
  }
  function replace(next) {
    onChange?.();
    setCells(next);
    setPasteError('');
  }
  return { cells, update, replace, randomize, clear: () => replace({}), pasteError, setPasteError };
}

function moveFocus(event, row, col, rows, cols) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
  const offsets = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1],
    ArrowRight: [0, 1], Enter: [event.shiftKey ? -1 : 1, 0] };
  const offset = offsets[event.key];
  if (!offset) return; // Tab and Shift+Tab keep their native behavior.
  event.preventDefault();
  const nextRow = row + offset[0], nextCol = col + offset[1];
  if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) return;
  const next = event.currentTarget.closest('fieldset').elements[nextRow * cols + nextCol];
  next.focus();
  next.select();
}

export default function MatrixDraft({ label, rows, cols, draft, augmented = false, isHighlighted, maxChars, variableLabels, requireConstants = false }) {
  const id = useId();
  const { errors } = readMatrix(draft.cells, rows, cols, augmented, maxChars);
  function paste(event, row, col) {
    const text = event.clipboardData.getData('text/plain');
    if (!/[\t\r\n]/.test(text)) return;
    event.preventDefault();
    try {
      draft.update(spreadsheetPatch(text, row, col, rows, cols, augmented, maxChars));
    } catch (error) {
      draft.setPasteError(error.message);
    }
  }
  return <fieldset className="matrix-field"><legend>{label}</legend>
    <div className="matrix-scroll"><div className={'matrix-brackets' + (variableLabels ? ' equation-grid' : '')} style={{ '--cols': cols }}>
      {Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => {
        const key = cellKey(row, col, cols, augmented);
        const input = draft.cells[key] ?? '';
        const rhs = augmented && col === cols - 1;
        const field = <input key={key} aria-label={label + ', row ' + (row + 1) + ', column ' + (col + 1)}
          className={rhs ? 'constant' : ''} autoComplete="off" placeholder={rhs && requireConstants ? 'RHS' : '0'}
          data-highlighted={isHighlighted?.(row, col) || undefined}
          aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? id + key : undefined}
          value={input} onChange={event => draft.update({ [key]: event.target.value })}
          onBlur={() => {
            if (input.trim() && !errors[key]) {
              const reduced = formatFraction(readCell(input).value);
              if (reduced !== input) draft.update({ [key]: reduced });
            }
          }}
          onKeyDown={event => moveFocus(event, row, col, rows, cols)}
          onPaste={event => paste(event, row, col)} />;
        if (!variableLabels) return field;
        return <div className="equation-term" key={key}>{col > 0 && <span aria-hidden="true">{rhs ? '=' : '+'}</span>}
          {field}{!rhs && variableLabels[col]}</div>;
      }))}
    </div></div>
    {Object.entries(errors).map(([key, error]) => <p className="input-error" key={key} id={id + key}>{error}</p>)}
    {draft.pasteError && <p role="alert" className="input-error">Paste not applied: {draft.pasteError}</p>}
  </fieldset>;
}
