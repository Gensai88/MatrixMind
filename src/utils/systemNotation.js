import { tex, operand } from './fractionTex.js';
import { formatFraction } from '../math/fractions.js';

export const variable = col => 'x_{' + (col + 1) + '}';
export const parameter = (i,n) => n === 1 ? 't' : 't_{' + (i+1) + '}';
export const columnVector = values => '\\begin{bmatrix}' + values.map(tex).join('\\\\') + '\\end{bmatrix}';

function polynomial(coefficients, symbols) {
  let result = '';
  coefficients.forEach((value,i) => {
    if (!value.numerator) return;
    const negative = value.numerator < 0n;
    const magnitude = { ...value, numerator: negative ? -value.numerator : value.numerator };
    const factor = symbols[i] && magnitude.numerator === magnitude.denominator ? '' : tex(magnitude);
    result += (negative ? '-' : result ? '+' : '') + factor + symbols[i];
  });
  return result || '0';
}
export function equationTex(row) {
  const coefficients = row.slice(0,-1);
  return polynomial(coefficients, coefficients.map((_,i) => variable(i))) + '=' + tex(row.at(-1));
}
export function affineTex(expression) {
  return polynomial(expression, expression.map((_,i) => i === 0 ? '' : parameter(i-1,expression.length-1)));
}
export function substitutionLines(step) {
  const { variable: col, pivot, known, sum, remainder, value, equation } = step;
  const x = variable(col), rhs = tex(equation.at(-1));
  const pivotTerm = polynomial([pivot],[x]);
  const lines = [equationTex(equation)];
  if (known.length) {
    lines.push(pivotTerm + known.map(k => (k.coefficient.numerator < 0n ? '' : '+') + tex(k.coefficient) +
      '\\left(' + affineTex(k.value) + '\\right)').join('') + '=' + rhs);
    for (const k of known) lines.push(operand(k.coefficient) + '\\left(' + affineTex(k.value) + '\\right)=' + affineTex(k.product));
    lines.push(pivotTerm + '+\\left(' + affineTex(sum) + '\\right)=' + rhs);
    lines.push(pivotTerm + '=' + affineTex(remainder));
  }
  lines.push(x + '=\\frac{' + affineTex(remainder) + '}{' + tex(pivot) + '}');
  lines.push(x + '=' + affineTex(value));
  return lines.filter((line,i) => i === 0 || line !== lines[i-1]);
}
export function verificationLines(row, check) {
  const substitution = check.vector.map((v,i) => operand(row[i]) + '\\left(' + tex(v) + '\\right)').join('+');
  const products = check.products.map(operand).join('+');
  return [substitution, products, tex(check.actual)].map(lhs => lhs + '=' + tex(check.expected));
}
export function answerText(solution) {
  const { system, vectors } = solution;
  if (!vectors) return 'No solution: 0 = ' + formatFraction(solution.final[solution.contradiction].at(-1));
  const point = vectors.particular.map(formatFraction);
  if (!vectors.directions.length) return point.map((v,i) => 'x' + (i+1) + ' = ' + v).join('\n');
  return 'x = (' + point.join(', ') + ')' + vectors.directions.map((v,i) =>
    ' + t' + (vectors.directions.length === 1 ? '' : i+1) + ' (' + v.map(formatFraction).join(', ') + ')').join('');
}
