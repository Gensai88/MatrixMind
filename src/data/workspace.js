import {
  LayoutDashboard, Grid2X2, Rows3, ListFilter, Waypoints, SquareFunction,
  FlipHorizontal2, GraduationCap, Layers3, History, Info, Printer, Gamepad2, Axis3D, Boxes,
} from 'lucide-react';

export const dashboard = { title: 'Dashboard', path: '/', icon: LayoutDashboard };
export const calculators = [
  { id: 'matrix', title: 'Matrix Calculator', path: '/matrix', icon: Grid2X2, tone: 'violet', phase: 4,
    description: 'Add, multiply, transpose, and scale matrices.', formula: String.raw`A+B=\begin{bmatrix}a+e&b+f\\c+g&d+h\end{bmatrix}` },
  { id: 'rows', title: 'Row Operations', path: '/row-operations', icon: Rows3, tone: 'teal', phase: 5,
    description: 'Transform one row at a time and trace each change.', formula: String.raw`R_i\leftarrow R_i+kR_j` },
  { id: 'rref', title: 'RREF Calculator', path: '/rref', icon: ListFilter, tone: 'blue', phase: 6,
    description: 'Reduce a matrix using elementary row operations.', formula: String.raw`A\xrightarrow{\mathrm{RREF}}\begin{bmatrix}1&0&a\\0&1&b\end{bmatrix}` },
  { id: 'system', title: 'Linear System Solver', path: '/systems', icon: Waypoints, tone: 'teal', phase: 7,
    description: 'Find solutions to a system of linear equations.', formula: String.raw`A\mathbf{x}=\mathbf{b}` },
  { id: 'determinant', title: 'Determinant Calculator', path: '/determinant', icon: SquareFunction, tone: 'amber', phase: 8,
    description: 'Find the determinant of a square matrix.', formula: String.raw`\det(A)=ad-bc` },
  { id: 'inverse', title: 'Matrix Inverse Calculator', path: '/inverse', icon: FlipHorizontal2, tone: 'rose', phase: 9,
    description: 'Find an inverse through row reduction.', formula: String.raw`[\,A\mid I\,]\longrightarrow[\,I\mid A^{-1}\,]` },
];
export const practice = { title: 'Practice Mode', path: '/practice', icon: GraduationCap, tone: 'indigo',
  description: 'Solve generated problems, get hints, and track your progress.', formula: String.raw`R_2\leftarrow R_2-kR_1` };
export const applications = { title: 'Real-World Applications', path: '/applications', icon: Layers3 };
export const historyPage = { title: 'Calculation History', path: '/history', icon: History };
export const about = { title: 'About', path: '/about', icon: Info };
export const navGroups = [
  { label: 'Main', items: [dashboard] },
  { label: 'Calculators', items: calculators },
  { label: 'Learning', items: [practice, applications] },
  { label: 'Other', items: [historyPage, about] },
];

export const scenarios = [
  { id: 'printing', title: 'Printing Business Price Calculator', icon: Printer, tone: 'violet',
    description: 'Reconstruct the selling prices at fictional Tala Paper Studio from its customer receipts.', concept: 'Systems of equations' },
  { id: 'gaming', title: 'Gaming Hardware Sales Analyzer', icon: Gamepad2, tone: 'blue',
    description: 'Compare branch revenue and product sales at fictional Konsol Corner PH.', concept: 'Matrix multiplication' },
  { id: 'geometry', title: 'Geometric Transformation Studio', icon: Axis3D, tone: 'teal',
    description: 'Move a polygon as a graphics editor would, one transformation at a time.', concept: 'Affine transformations' },
  { id: 'inventory', title: 'Inventory Management Simulator', icon: Boxes, tone: 'amber',
    description: 'Reconcile stock, deliveries, and sales across branches of a fictional electronics retailer.', concept: 'Matrix addition and subtraction' },
];
