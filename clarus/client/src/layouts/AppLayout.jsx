import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/profile', label: 'Profile' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const Nav = () => (
    <nav className="flex flex-col gap-1 px-3">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `relative px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive ? 'bg-surface text-text' : 'text-text-muted hover:text-text hover:bg-surface'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-accent rounded-r" />}
              <span className="ml-2">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-bg">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-bg">
        <div className="px-6 py-5 border-b border-border">
          <div className="text-lg font-semibold tracking-tight">Clarus</div>
          <div className="text-xs text-text-muted">Decision Intelligence</div>
        </div>
        <div className="py-4 flex-1"><Nav /></div>
        <div className="p-3 border-t border-border">
          <button className="btn-ghost w-full justify-start" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-bg border-r border-border flex flex-col">
            <div className="px-6 py-5 border-b border-border">
              <div className="text-lg font-semibold">Clarus</div>
            </div>
            <div className="py-4 flex-1"><Nav /></div>
            <div className="p-3 border-t border-border">
              <button className="btn-ghost w-full justify-start" onClick={handleLogout}>Sign out</button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-bg flex items-center justify-between px-4 md:px-6">
          <button className="md:hidden btn-ghost px-2" onClick={() => setOpen(true)} aria-label="Open menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
          </button>
          <div />
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm">{user?.name}</div>
              <div className="text-xs text-text-muted">{user?.email}</div>
            </div>
            <div className="h-8 w-8 rounded-full bg-surface border border-border flex items-center justify-center text-sm">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
