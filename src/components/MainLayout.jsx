import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { navGroups, scenarios, applications } from '../data/workspace.js';
import RestoreGate from './RestoreGate.jsx';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

export default function MainLayout() {
  const [compact, setCompact] = useState(false);
  const drawer = useRef(null);
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/';
  const page = navGroups.flatMap(group => group.items).find(item => item.path === path);
  const scenario = scenarios.find(item => path === applications.path + '/' + item.id);
  const title = scenario?.title || page?.title || (path.startsWith('/history/')?'Calculation History':'Page not found');
  useEffect(() => {
    document.title = title + ' · MatrixMind';
    drawer.current.close();
    window.scrollTo(0, 0);
  }, [pathname, title]);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 761px)');
    const close = () => { if (media.matches) drawer.current.close(); };
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  return <div className={'app-shell' + (compact ? ' compact' : '')}>
    <a className="skip-link" href="#main">Skip to content</a>
    <aside id="sidebar" className="sidebar"><Sidebar compact={compact} /></aside>
    <dialog ref={drawer} className="drawer" aria-label="Navigation" onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); drawer.current.close(); }
    }} onClick={event => {
      if (event.target === drawer.current && event.clientX >= drawer.current.getBoundingClientRect().right) drawer.current.close();
    }}>
      <Sidebar onClose={() => drawer.current.close()} />
    </dialog>
    <div className="workspace">
      <Navbar title={title} compact={compact} toggle={() => setCompact(!compact)} openMobile={() => drawer.current.showModal()} />
      <main id="main" tabIndex="-1"><RestoreGate><Outlet /></RestoreGate></main>
    </div>
  </div>;
}
