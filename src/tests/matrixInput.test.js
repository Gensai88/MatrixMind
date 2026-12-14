import { describe, expect, it } from 'vitest';
import { formatFraction } from '../math/fractions.js';
import { readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';

describe('matrix input', () => {
  it('reads visible cells as exact values, with blanks interpreted as zero', () => {
    const { matrix, errors } = readMatrix({ '0:0': '  ', '0:1': '0.5', '2:0': 'bad' }, 2, 2);
    expect(matrix.map(row => row.map(formatFraction))).toEqual([['0', '1/2'], ['0', '0']]);
    expect(errors).toEqual({});
  });

  it('reports the location of every error and does not return a partial matrix', () => {
    const result = readMatrix({ '0:1': '1/0', '1:rhs': 'x' }, 2, 3, true);
    expect(result.matrix).toBeNull();
    expect(result.errors['0:1']).toMatch(/Row 1, column 2:.*zero/);
    expect(result.errors['1:rhs']).toMatch(/Row 2, column 3:/);
  });

  it('keeps the right-hand side separate when the variable count changes', () => {
    const patch = spreadsheetPatch('2\t3\t4\r\n5\t6\t7\r\n', 0, 0, 2, 3, true);
    const { matrix } = readMatrix(patch, 2, 4, true);
    expect(matrix.map(row => row.map(formatFraction))).toEqual([['2', '3', '0', '4'], ['5', '6', '0', '7']]);
  });

  it('pastes from the selected cell, reduces entries and retains empty spreadsheet cells', () => {
    expect(spreadsheetPatch('-.50\t\n-2/-4\t6', 1, 1, 3, 3)).toEqual({
      '1:1': '-1/2', '1:2': '', '2:1': '1/2', '2:2': '6',
    });
  });

  it.each([
    ['1\t2\n3', /rectangular/], ['1\t2\t3', /fit/], ['1\t2\n3\t4/0', /Row 2, column 2/],
  ])('rejects a whole invalid block: %j', (text, expected) => {
    expect(() => spreadsheetPatch(text, 0, 0, 2, 2)).toThrow(expected);
  });
});
