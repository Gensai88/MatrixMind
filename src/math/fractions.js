// A rational has a positive denominator and no common factor other than 1.
function gcd(a, b) {
  while (b !== 0n) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}

export function fraction(numerator, denominator = 1n) {
  if (typeof numerator !== 'bigint' || typeof denominator !== 'bigint') {
    throw new TypeError('Construct a fraction from BigInt integers.');
  }
  if (denominator === 0n) throw new RangeError('The denominator cannot be zero.');
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = gcd(numerator < 0n ? -numerator : numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

export function parseFraction(text) {
  const input = text.trim();
  const ratio = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(input);
  if (ratio) return fraction(BigInt(ratio[1]), BigInt(ratio[2]));
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)) {
    throw new SyntaxError('Enter an integer, decimal, or fraction such as -3/4.');
  }
  const [whole, digits = ''] = input.split('.');
  // Concatenate the digits before converting; no floating-point step is involved.
  return fraction(BigInt(whole + digits), 10n ** BigInt(digits.length));
}

export function formatFraction({ numerator, denominator }) {
  return denominator === 1n ? String(numerator) : numerator + '/' + denominator;
}

export function add(a, b) {
  return fraction(a.numerator * b.denominator + b.numerator * a.denominator,
    a.denominator * b.denominator);
}

export function subtract(a, b) {
  return fraction(a.numerator * b.denominator - b.numerator * a.denominator,
    a.denominator * b.denominator);
}

export function multiply(a, b) {
  return fraction(a.numerator * b.numerator, a.denominator * b.denominator);
}

export function divide(a, b) {
  if (b.numerator === 0n) throw new RangeError('Cannot divide by zero.');
  return fraction(a.numerator * b.denominator, a.denominator * b.numerator);
}
