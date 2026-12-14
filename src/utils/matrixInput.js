import { formatFraction, parseFraction } from '../math/fractions.js';

export function cellKey(row, col, cols, augmented) {
  return row + ':' + (augmented && col === cols - 1 ? 'rhs' : col);
}

// Empty draft cells keep their placeholder and represent zero when read.
export function readCell(text = '', maxChars = Infinity) {
  try {
    if (text.length > maxChars) throw new RangeError('Use at most ' + maxChars + ' characters per entry.');
    return { value: parseFraction(text.trim() || '0'), error: null };
  } catch (error) {
    return { value: null, error: error.message };
  }
}

export function readMatrix(cells, rows, cols, augmented = false, maxChars) {
  const errors = {};
  const matrix = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => {
      const key = cellKey(row, col, cols, augmented);
      const { value, error } = readCell(cells[key], maxChars);
      if (error) errors[key] = 'Row ' + (row + 1) + ', column ' + (col + 1) + ': ' + error;
      return value;
    }));
  return { matrix: Object.keys(errors).length ? null : matrix, errors };
}

// Build an entire patch first. A bad value or oversized block changes no cells.
export function spreadsheetPatch(text, row, col, rows, cols, augmented = false, maxChars) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  const block = lines.map(line => line.split('\t'));
  const width = block[0].length;
  if (block.some(line => line.length !== width)) {
    throw new Error('Paste a rectangular block with the same number of columns in every row.');
  }
  if (row + block.length > rows || col + width > cols) {
    throw new Error('The pasted block does not fit. Increase the dimensions or choose another starting cell.');
  }
  const patch = {};
  block.forEach((line, y) => line.forEach((text, x) => {
    const { value, error } = readCell(text, maxChars);
    if (error) throw new Error('Row ' + (row + y + 1) + ', column ' + (col + x + 1) + ': ' + error);
    patch[cellKey(row + y, col + x, cols, augmented)] = text.trim() ? formatFraction(value) : '';
  }));
  return patch;
}
