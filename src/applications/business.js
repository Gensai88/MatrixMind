import { add, fraction, formatFraction, multiply, parseFraction, subtract } from '../math/fractions.js';
import { addMatrices, multiplyMatrices, subtractMatrices } from '../math/matrixOperations.js';
import { solveLinearSystem, verifySolution } from '../math/linearSystemSolver.js';

const zero = fraction(0n);
const sum = values => values.reduce(add, zero);
const byColumn = matrix => matrix[0].map((_, j) => sum(matrix.map(row => row[j])));

export function readValue(input, label, whole = false) {
  let value;
  try { value = parseFraction(String(input)); }
  catch { throw new Error(label + ': enter a number or fraction with a nonzero denominator.'); }
  if (value.numerator < 0n || (whole && value.denominator !== 1n))
    throw new Error(label + ': enter a nonnegative ' + (whole ? 'whole number.' : 'amount.'));
  return value;
}

const php = new Intl.NumberFormat('en-PH', { style:'currency', currency:'PHP' });
// Round to centavos exactly (half away from zero); never round the solver inputs.
export function pesos({ numerator, denominator }) {
  const abs = numerator < 0n ? -numerator : numerator;
  const cents = (200n * abs + denominator) / (2n * denominator);
  return (numerator < 0n && cents ? '−' : '') + php.formatToParts(cents / 100n)
    .map(part => part.type === 'fraction' ? String(cents % 100n).padStart(2,'0') : part.value).join('');
}

function quantities(grid, name) {
  return grid.map((row,i) => row.map((cell,j) => readValue(cell, name+' row '+(i+1)+', column '+(j+1), true)));
}

export function printing({ units, amounts }, method = 'gaussian') {
  const a = quantities(units,'Order');
  const augmented = a.map((row,i) => [...row,readValue(amounts[i],'Order '+(i+1)+' total')]);
  const solution = solveLinearSystem(augmented,method);
  return { a, augmented, solution, verification:verifySolution(solution) };
}

function maxima(values) {
  const max = values.reduce((a,b) => subtract(a,b).numerator >= 0n ? a : b);
  return values.flatMap((v,i) => subtract(v,max).numerator === 0n ? [i] : []);
}

export function sales({ units, prices }) {
  const a = quantities(units,'Sales');
  const b = prices.map((p,j) => [readValue(p,'Product '+(j+1)+' price')]);
  const solution = multiplyMatrices(a,b);
  const branch = solution.result.map(row => row[0]);
  const counts = byColumn(a);
  const product = counts.map((count,j) => multiply(count,b[j][0]));
  return {a,b,solution,branch,counts,product,total:sum(branch),topBranches:maxima(branch),
    bestSellers:maxima(counts),topProducts:maxima(product)};
}

export function inventory({ initial, deliveries, sold, threshold }) {
  const limit = readValue(threshold,'Low-stock threshold',true);
  const addition = addMatrices(quantities(initial,'Initial stock'),quantities(deliveries,'Deliveries'));
  const subtraction = subtractMatrices(addition.result,quantities(sold,'Sold'));
  const final = subtraction.result;
  const status = final.map(row => row.map(value => {
    if (value.numerator < 0n) return 'Oversold by '+formatFraction(subtract(zero,value));
    if (value.numerator === 0n) return 'Out of stock';
    return subtract(value,limit).numerator <= 0n ? 'Low stock' : 'In stock';
  }));
  return { addition, subtraction, final, status, branch:final.map(sum), product:byColumn(final) };
}
