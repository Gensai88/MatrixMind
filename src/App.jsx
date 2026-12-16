import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout.jsx';

import { About, NotFound } from './pages/WorkspacePages.jsx';
import { calculators } from './data/workspace.js';
import '@fontsource-variable/inter/wght.css';
import './styles/theme.css';
import './styles/layout.css';
import './styles/pages.css';

// The generic placeholder is not used by any current calculator.
const CalculatorLayout = lazy(() => import('./components/CalculatorLayout.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Practice = lazy(() => import('./pages/Practice.jsx'));
const Applications = lazy(() => import('./pages/RealWorldApplications.jsx'));
const MatrixCalculator = lazy(() => import('./pages/MatrixCalculator.jsx'));
const RowOperations = lazy(() => import('./pages/RowOperations.jsx'));
const RrefCalculator = lazy(() => import('./pages/RrefCalculator.jsx'));
const LinearSystemSolver = lazy(() => import('./pages/LinearSystemSolver.jsx'));
const DeterminantCalculator = lazy(() => import('./pages/DeterminantCalculator.jsx'));
const InverseCalculator = lazy(() => import('./pages/InverseCalculator.jsx'));

export default function App() {
  // Keep a manual solution when navigating between tools, but not after reload.
  const [rowSession, setRowSession] = useState(null);
  const active = rowSession !== null;
  useEffect(() => {
    if (!active) return;
    function warn(event) { event.preventDefault(); event.returnValue = ''; }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
  function calculatorPage(tool) {
    if (tool.id === 'inverse') return <InverseCalculator tool={tool} />;
    if (tool.id === 'determinant') return <DeterminantCalculator tool={tool} />;
    if (tool.id === 'system') return <LinearSystemSolver tool={tool} />;
    if (tool.id === 'rref') return <RrefCalculator tool={tool} />;
    if (tool.id === 'rows') return <RowOperations tool={tool} session={rowSession} setSession={setRowSession} />;
    if (tool.id === 'matrix') return <MatrixCalculator tool={tool} />;
    return <CalculatorLayout key={tool.id} tool={tool} />;
  }
  return <BrowserRouter><Routes><Route element={<MainLayout />}>
    <Route index element={<Suspense fallback={<p role="status">Loading dashboard…</p>}><Dashboard /></Suspense>} />
    {calculators.map(tool => <Route key={tool.id} path={tool.path} element={
      <Suspense fallback={<p role="status">Loading calculator…</p>}>{calculatorPage(tool)}</Suspense>} />)}
    <Route path="/practice" element={<Suspense fallback={<p role="status">Loading practice…</p>}><Practice /></Suspense>} />
    <Route path="/applications/:id?" element={<Suspense fallback={<p role="status">Loading applications…</p>}><Applications /></Suspense>} />
    <Route path="/history/:id?" element={<Suspense fallback={<p role="status">Loading history…</p>}><History /></Suspense>} />
    <Route path="/about" element={<About />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter>;
}
