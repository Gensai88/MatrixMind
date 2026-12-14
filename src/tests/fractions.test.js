import { describe, expect, it } from 'vitest';
import { add, divide, formatFraction, fraction, multiply, parseFraction, subtract } from '../math/fractions.js';

describe('canonical fractions', () => {
  it.each([
    ['0', '0'], ['-0/7', '0'], ['-12', '-12'], [' +6 / -8 ', '-3/4'],
    ['-6/-8', '3/4'], ['0.125', '1/8'], ['-.50', '-1/2'], ['3.', '3'],
    ['000.0200', '1/50'], ['9007199254740993.5', '18014398509481987/2'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(formatFraction(parseFraction(input))).toBe(expected);
  });

  it.each(['', '-', '.', '1/', '1/2/3', '1/0', '0/-0', '3a', '1e3', 'Infinity', 'NaN', '1 2'])(
    'rejects %j rather than guessing', input => expect(() => parseFraction(input)).toThrow()
  );

  it('keeps zero in canonical form and rejects a zero denominator', () => {
    expect(fraction(0n, -999n)).toEqual({ numerator: 0n, denominator: 1n });
    expect(() => fraction(1n, 0n)).toThrow(/denominator/);
  });
});

describe('exact arithmetic', () => {
  it.each([
    [add, '0.1', '0.2', '3/10'], [subtract, '1/3', '5/6', '-1/2'],
    [multiply, '-3/4', '8/9', '-2/3'], [divide, '3/7', '-6/5', '-5/14'],
    [subtract, '1/2', '.50', '0'], [multiply, '0', '-7/3', '0'],
  ])('%s on %s and %s', (operation, left, right, expected) => {
    const a = Object.freeze(parseFraction(left));
    const b = Object.freeze(parseFraction(right));
    expect(formatFraction(operation(a, b))).toBe(expected);
  });

  it('rejects division by zero, including zero divided by zero', () => {
    for (const numerator of [0n, 1n]) {
      expect(() => divide(fraction(numerator), fraction(0n))).toThrow(/divide by zero/);
    }
  });
});
