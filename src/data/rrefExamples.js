// Inputs only: the solver calculates every output, including the examples.
export const rrefExamples = [
  { name: 'Beginner', augmented: true, rows: [[2, 3, 4], [3, 2, 7]] },
  { name: 'Intermediate', augmented: true, rows: [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]] },
  { name: 'Advanced 5×5 · A', augmented: true, rows: [[2,1,1,-1,1,1], [1,2,1,1,1,2], [1,0,2,1,1,2], [0,1,1,2,1,-3], [1,1,-1,1,3,1]] },
  { name: 'Advanced 5×5 · B', augmented: true, rows: [[2,1,3,1,0,3], [1,1,0,1,1,-1], [1,0,1,1,1,4], [1,1,1,2,1,2], [0,1,1,1,2,1]] },
  { name: 'Infinitely many solutions', augmented: true, rows: [[1,2,4], [2,4,8]] },
  { name: 'No solution', augmented: true, rows: [[1,2,4], [2,4,9]] },
  { name: 'Rectangular matrix', augmented: false, rows: [[1,2,3,4], [2,4,6,8], [0,1,2,3]] },
  { name: 'Zero matrix', augmented: false, rows: [[0,0,0], [0,0,0], [0,0,0]] },
];
