import { formatFraction } from '../math/fractions.js';
import { decimalText } from '../utils/matrixDisplay.js';

export default function RowMatrix({ matrix, augmented, decimal, label, target, source, column,
  pivotRow = source, eliminationRow = target, after = false, affected = [], onPick }) {
  const split = augmented?.leftCols ?? matrix[0].length - 1;
  return <div className="row-matrix-scroll"><table className="row-matrix" aria-label={label}>
    <thead><tr><th scope="col">Row</th>{matrix[0].map((_, c) =>
      <th scope="col" key={c}>{augmented && c >= split ? (augmented.leftCols ? 'Right '+(c-split+1) : 'RHS') : c + 1}</th>)}</tr></thead>
    <tbody>{matrix.map((row, r) => {
      const role = r === target ? 'Target' : r === source ? 'Source' : '';
      return <tr key={r} data-role={role} className={affected.includes(r) ? 'changed-row' : ''}>
        <th scope="row">{onPick ? <button onClick={() => onPick(r)} aria-label={'Select row ' + (r+1)}>R{r+1}</button> : 'R' + (r+1)}
          {role && <small>{role}</small>}</th>
        {row.map((value, c) => {
          const marker = c === column && r === pivotRow ? 'Pivot' : c === column && r === eliminationRow ? 'Eliminate' : '';
          const markerLabel = after && marker === 'Eliminate' ? 'Cleared' : marker;
          const text = decimal ? decimalText(value) : formatFraction(value);
          return <td key={c} className={augmented && c === split ? 'rhs' : ''} data-marker={marker}>
            {onPick ? <button onClick={() => onPick(r,c)} aria-label={'Row ' + (r+1) + ', column ' + (c+1) + ': ' + text}>
              {text}{marker && <small>{markerLabel}</small>}</button> : <>{text}{marker && <small>{markerLabel}</small>}</>}
          </td>;
        })}
      </tr>;
    })}</tbody>
  </table></div>;
}
