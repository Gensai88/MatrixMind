export function tex({ numerator, denominator }) {
  if (denominator === 1n) return String(numerator);
  const sign = numerator < 0n ? '-' : '';
  return sign + '\\frac{' + (numerator < 0n ? -numerator : numerator) + '}{' + denominator + '}';
}

export function operand(value) {
  return value.numerator < 0n ? '(' + tex(value) + ')' : tex(value);
}
