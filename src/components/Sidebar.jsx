import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  CalendarCheck2,
  BellRing,
  FileText,
  BarChart3,
  ListTodo,
  LogOut,
  MailSearch,
  Settings,
} from 'lucide-react';
import Logo from './Logo';

function Sidebar({ counts, isOpen, onClose, user, onLogout }) {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    {
      to: '/applications',
      label: 'My Applications',
      icon: Briefcase,
      count: counts.applications,
    },
    {
      to: '/interviews',
      label: 'Interview Tracker',
      icon: CalendarCheck2,
      count: counts.interviews,
    },
    {
      to: '/followups',
      label: 'Follow-up Reminders',
      icon: BellRing,
      count: counts.followUps,
    },
    {
      to: '/resumes',
      label: 'Resume Tracker',
      icon: FileText,
      count: counts.resumes,
    },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    {
      to: '/next-actions',
      label: 'Next Actions',
      icon: ListTodo,
      count: counts.nextActions,
    },
    { to: '/email-detections', label: 'Email Detections', icon: MailSearch },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <Logo />
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
            >
              <span className="nav-item-left">
                <Icon size={17} />
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="nav-count">{item.count}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-account">
        <div className="account-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
        <div className="account-copy"><strong>{user?.name}</strong><span>{user?.email}</span></div>
        <button type="button" className="icon-btn account-logout" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
      </div>
    </aside>
  );
}

export default Sidebar;
