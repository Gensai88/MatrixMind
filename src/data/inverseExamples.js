import { determinantExamples } from './determinantExamples.js';
export const inverseExamples = [
  { name: 'Basic 2×2', rows: [[2,1],[5,3]] },
  { name: 'Fractional answer', rows: [[4,7],[2,6]] },
  determinantExamples[1], determinantExamples[2], determinantExamples[3],
  { name: 'Identity matrix', rows: [[1,0,0],[0,1,0],[0,0,1]] },
  { name: 'Advanced examination matrix', rows: determinantExamples[5].rows },
];
