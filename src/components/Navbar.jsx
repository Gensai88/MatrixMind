import { ChevronRight, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

export default function Navbar({ title, compact, toggle, openMobile }) {
  return <header className="topbar">
    <button className="icon-button desktop-toggle" onClick={toggle} aria-expanded={!compact} aria-controls="sidebar"
      aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}>{compact ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
    <button className="icon-button mobile-toggle" onClick={openMobile} aria-label="Open navigation" aria-haspopup="dialog"><Menu size={20} /></button>
    <nav aria-label="Breadcrumb" className="breadcrumbs"><Link to="/">Workspace</Link><ChevronRight size={14} /><span aria-current="page">{title}</span></nav>
    <ThemeToggle />
  </header>;
}
