export const determinantExamples = [
  { name: 'Basic 2×2', rows: [[2,3],[1,4]] },
  { name: 'Basic 3×3', rows: [[1,2,3],[0,1,4],[5,6,0]] },
  { name: 'Singular matrix', rows: [[1,2,3],[2,4,6],[3,6,9]] },
  { name: 'Row interchange required', rows: [[0,2],[3,4]] },
  { name: 'Fractional matrix', rows: [['1/2','1/3'],['1/4','1/5']] },
  { name: 'Elimination exam · 5×5', rows: [[1,2,4,1,2],[3,1,-2,4,2],[1,-2,-1,2,1],[1,1,-2,1,-2],[2,-4,1,0,1]] },
  { name: 'Signed permutation exam · 5×5', rows: [[0,2,0,0,4],[2,0,3,0,1],[0,4,0,0,0],[0,1,0,3,0],[0,0,2,0,0]] },
];
