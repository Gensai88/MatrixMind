import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { navGroups } from '../data/workspace.js';
import Brand from './Brand.jsx';

export default function Sidebar({ compact = false, onClose }) {
  return <>
    <div className="sidebar-head"><Brand compact={compact} onClick={onClose} />
      {onClose && <button className="icon-button" onClick={onClose} aria-label="Close navigation"><X /></button>}
    </div>
    <nav className="side-nav" aria-label="Main navigation">
      {navGroups.map(({ label, items }) => <div className="nav-group" key={label}>
        <div className="nav-label">{label}</div>
        {items.map(({ path, title, icon: Icon }) =>
          <NavLink key={path} end={path === '/'} to={path} onClick={onClose}
            aria-label={title} title={compact ? title : undefined}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <Icon size={18} /><span>{title}</span>
          </NavLink>)}
      </div>)}
    </nav>
    {!compact && <div className="course"><span className="course-symbol">∑</span><div><strong>Linear Algebra</strong><small>MATH 018</small></div></div>}
  </>;
}
