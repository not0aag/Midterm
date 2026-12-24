import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sun,
  Timer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { currentStreak } from '../lib/streak';

const links = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/decks', label: 'Decks', icon: BookOpen },
  { to: '/review', label: 'Review', icon: GraduationCap },
  { to: '/quiz', label: 'Quiz', icon: Timer },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/analytics', label: 'Progress', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const mobilePrimary = links.slice(0, 4);

export function Layout() {
  const { dueCount, state, updateSettings } = useApp();
  const { resolved } = useTheme();
  const streak = currentStreak(state.streak);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const moreActive = links.slice(4).some((link) => location.pathname.startsWith(link.to));

  useEffect(() => {
    if (!moreOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMoreOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <img src="/favicon.svg" alt="" />
          </div>
          <div>
            <strong>Midterm Study Hub</strong>
            <span>Study smarter</span>
          </div>
        </div>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="due-pill">
            <span>Due today</span>
            <strong>{dueCount}</strong>
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">{streak}-day streak</span>
            <button
              className="icon-btn"
              type="button"
              aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              onClick={() => updateSettings({ theme: resolved === 'dark' ? 'light' : 'dark' })}
            >
              {resolved === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
      {moreOpen && (
        <button
          className="more-backdrop"
          type="button"
          aria-label="Close more menu"
          onClick={() => setMoreOpen(false)}
        />
      )}
      {moreOpen && (
        <div className="more-sheet" role="dialog" aria-label="More pages">
          {links.slice(4).map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => setMoreOpen(false)}>
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
          <button
            className="btn secondary"
            type="button"
            onClick={() => updateSettings({ theme: resolved === 'dark' ? 'light' : 'dark' })}
          >
            {resolved === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </div>
      )}
      <nav className="bottom-nav" aria-label="Mobile">
        {mobilePrimary.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setMoreOpen(false)}>
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
        <button
          className={`more-btn ${moreOpen || moreActive ? 'active' : ''}`}
          type="button"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((value) => !value)}
        >
          <Menu size={18} />
          More
        </button>
      </nav>
    </div>
  );
}
