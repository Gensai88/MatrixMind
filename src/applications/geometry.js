import { formatFraction, parseFraction } from '../math/fractions.js';
import { multiplyMatrices } from '../math/matrixOperations.js';

export const shapes = {
  Triangle:[[2,3],[0,1],[3,0]], Square:[[1,1],[3,1],[3,3],[1,3]],
  Rectangle:[[-3,-1],[3,-1],[3,1],[-3,1]], Pentagon:[[0,3],[3,1],[2,-2],[-2,-2],[-3,1]],
  'Custom polygon':[[0,0],[3,0],[1,2]]
};
export const reflections = {
  'X-axis':[[1,0],[0,-1]], 'Y-axis':[[-1,0],[0,1]], Origin:[[-1,0],[0,-1]],
  'y = x':[[0,1],[1,0]], 'y = -x':[[0,-1],[-1,0]]
};
export function numeric({numerator,denominator}) {
  const n=Number(numerator), d=Number(denominator);
  if (Number.isFinite(n) && Number.isFinite(d)) return n/d;
  // A long composition can have very large integers but a small ratio.
  const digits=String(numerator<0n?-numerator:numerator), divisor=String(denominator);
  const a=digits.slice(0,16), b=divisor.slice(0,16);
  const exponent=(digits.length-a.length)-(divisor.length-b.length);
  return (numerator<0n?-1:1)*(Number(a)/Number(b))*10**exponent;
}
const rational = v => parseFraction(String(v));
const matrix = rows => rows.map(row=>row.map(rational));
const identity = () => matrix([[1,0,0],[0,1,0],[0,0,1]]);
const product = (a,b) => multiplyMatrices(a,b).result;

function bounded(value) {
  const f = rational(value);
  if (Math.abs(numeric(f)) > 1000 || !Number.isFinite(numeric(f))) throw new Error('Use coordinates and factors between −1000 and 1000.');
  return formatFraction(f);
}

export function transformation(spec) {
  const {type} = spec;
  let linear, translation = [0,0], approximate = false;
  switch (type) {
    case 'Rotation': {
      const angle = numeric(rational(bounded(spec.angle)));
      const radians = angle * Math.PI / 180;
      approximate = angle % 90 !== 0;
      const c = Math.cos(radians).toFixed(12), s = Math.sin(radians).toFixed(12);
      linear = [[c,(-Number(s)).toFixed(12)],[s,c]];
      break;
    }
    case 'Scaling': linear = [[bounded(spec.x),0],[0,bounded(spec.y)]]; break;
    case 'Reflection': linear = reflections[spec.axis]; break;
    case 'Horizontal shear': linear = [[1,bounded(spec.k)],[0,1]]; break;
    case 'Vertical shear': linear = [[1,0],[bounded(spec.k),1]]; break;
    case 'Translation': linear = [[1,0],[0,1]]; translation = [bounded(spec.x),bounded(spec.y)]; break;
    default: throw new Error('Unknown transformation.');
  }
  return {type, approximate, matrix:matrix([[...linear[0],translation[0]],[...linear[1],translation[1]],[0,0,1]])};
}

export function transformShape(points, operations) {
  if (points.length < 3 || points.length > 16) throw new Error('Use 3–16 polygon vertices.');
  const original = points.map(([x,y])=>[rational(bounded(x)),rational(bounded(y))]);
  let current = original, combined = identity();
  const steps = operations.map(spec=>{
    const step = transformation(spec);
    combined = product(step.matrix,combined);
    current = current.map(([x,y]) => product(step.matrix,[[x],[y],[rational(1)]]).slice(0,2).map(row=>row[0]));
    return {...step,points:current,spec};
  });
  return {original, steps, final:current, combined};
}

// Plotting is approximate; the stored matrices and vertex results are not interpolated.
export function animationPoints(from,to,spec,t) {
  if (spec.type === 'Rotation') {
    const angle = numeric(rational(spec.angle))*t*Math.PI/180;
    return from.map(([x,y])=>[Math.cos(angle)*x-Math.sin(angle)*y,Math.sin(angle)*x+Math.cos(angle)*y]);
  }
  return from.map((p,i)=>p.map((v,j)=>v+t*(to[i][j]-v)));
}
