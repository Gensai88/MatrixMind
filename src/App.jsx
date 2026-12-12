import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout.jsx';
import CalculatorLayout from './components/CalculatorLayout.jsx';
import { About, Applications, History, NotFound, Practice } from './pages/WorkspacePages.jsx';
import { calculators } from './data/workspace.js';
import '@fontsource-variable/inter/wght.css';
import './styles/theme.css';
import './styles/layout.css';
import './styles/pages.css';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));

export default function App() {
  return <BrowserRouter><Routes><Route element={<MainLayout />}>
    <Route index element={<Suspense fallback={<p role="status">Loading dashboard…</p>}><Dashboard /></Suspense>} />
    {calculators.map(tool => <Route key={tool.id} path={tool.path} element={<CalculatorLayout key={tool.id} tool={tool} />} />)}
    <Route path="/practice" element={<Practice />} />
    <Route path="/applications/:id?" element={<Applications />} />
    <Route path="/history" element={<History />} />
    <Route path="/about" element={<About />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter>;
}
