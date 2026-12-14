import { formatFraction } from '../math/fractions.js';

// Round using integers so even very large entries can be displayed accurately.
export function decimalText({ numerator, denominator }) {
  const magnitude = numerator < 0n ? -numerator : numerator;
  const scaled = magnitude * 1000000n;
  const rounded = (scaled + denominator / 2n) / denominator;
  const digits = String(rounded % 1000000n).padStart(6, '0').replace(/0+$/, '');
  const sign = numerator < 0n && rounded !== 0n ? '-' : '';
  const prefix = scaled % denominator === 0n ? '' : '≈ ';
  return prefix + sign + String(rounded / 1000000n) + (digits ? '.' + digits : '');
}

export function matrixTSV(matrix) {
  return matrix.map(row => row.map(formatFraction).join('\t')).join('\n');
}

export function matrixDraftCells(matrix) {
  const cells = {};
  matrix.forEach((row, i) => row.forEach((value, j) => { cells[i + ':' + j] = formatFraction(value); }));
  return cells;
}
