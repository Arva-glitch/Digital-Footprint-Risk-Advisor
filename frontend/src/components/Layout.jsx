import {
  BookOpen, ClipboardCheck, History, LayoutDashboard, LogIn, LogOut, Menu, X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { Logo } from './ui';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, auth: true },
  { to: '/assessment', label: 'New Assessment', icon: ClipboardCheck, auth: true },
  { to: '/history', label: 'History', icon: History, auth: true },
  { to: '/knowledge-base', label: 'Knowledge Base', icon: BookOpen, auth: false },
];

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV.filter((n) => !n.auth || user);

  const doLogout = async () => {
    await logout();
    onNavigate?.();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6"><Logo /></div>
      <nav className="flex-1 space-y-1 px-3">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to} onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-white ring-1 ring-white/10'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Icon className="h-[18px] w-[18px] transition group-hover:text-cyan-300" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/5 p-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 text-sm font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <button onClick={doLogout} title="Log out" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-red-300">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <NavLink to="/login" onClick={onNavigate} className="btn-primary w-full"><LogIn className="h-4 w-4" />Log in</NavLink>
        )}
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/5 bg-ink-950/60 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-ink-950/70 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-300 hover:bg-white/5" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-ink-900 animate-fade-up">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-slate-400 hover:bg-white/5" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
