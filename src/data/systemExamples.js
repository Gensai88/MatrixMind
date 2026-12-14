import { rrefExamples } from './rrefExamples.js';

export const systemExamples = [
  { name: 'Basic unique solution', rows: rrefExamples[0].rows },
  { name: 'Three variables', rows: rrefExamples[1].rows },
  { name: 'Five variables', rows: rrefExamples[2].rows },
  { name: 'Dependent equations', rows: rrefExamples[4].rows },
  { name: 'Contradictory equations', rows: rrefExamples[5].rows },
  { name: 'Underdetermined system', rows: [[1,1,1,6], [2,1,1,8]] },
  { name: 'Overdetermined system', rows: [[1,1,5], [2,-1,1], [3,2,12]] },
  { name: 'Printing business', rows: [[2,1,320],[1,2,430]],
    context: 'Let x₁ be the price of one notebook and x₂ the price of one sketchbook, in PHP. Each order gives one equation: 2 notebooks and 1 sketchbook total PHP 320; 1 notebook and 2 sketchbooks total PHP 430.' },
];
