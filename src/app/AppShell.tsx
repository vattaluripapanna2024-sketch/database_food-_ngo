import { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { HeartHandshake, Home, Building2, HandHeart, Truck } from 'lucide-react';
import { cn } from '../lib/cn';

export default function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <span>FoodShare</span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <TopNav to="/" icon={<Home className="h-4 w-4" />} label="Home" />
            <TopNav to="/donor" icon={<HandHeart className="h-4 w-4" />} label="Donor" />
            <TopNav to="/ngo" icon={<Building2 className="h-4 w-4" />} label="NGO" />
            <TopNav to="/volunteer" icon={<Truck className="h-4 w-4" />} label="Volunteer" />
          </nav>

          <div className="flex items-center gap-2">
            {!isHome && (
              <Link
                to="/"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                Back to Home
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>FoodShare • Local demo backend (no login)</span>
          <span className="text-xs">Data is stored in your browser (localStorage).</span>
        </div>
      </footer>
    </div>
  );
}

function TopNav({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold',
          isActive ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100',
        )
      }
      end={to === '/'}
    >
      {icon}
      {label}
    </NavLink>
  );
}

