import { CalendarCheck2, LogOut, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, loginDemo, logout } = useAuth();
  const location = useLocation();

  const navLinkClass = (path: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-50 text-indigo-700 font-semibold'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const initials = user?.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <span>
              Sport<span className="text-indigo-600">Hub</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link to="/" className={navLinkClass('/')}>
              Explorar espacios
            </Link>
            {user && (
              <Link to="/mis-reservas" className={navLinkClass('/mis-reservas')}>
                Mis Reservas
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to="/mis-reservas"
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 sm:hidden"
              >
                Mis Reservas
              </Link>
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 sm:flex">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                  {initials || 'U'}
                </span>
                <span className="text-xs font-semibold text-slate-700">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5 text-slate-500" />
                Salir
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => void loginDemo()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80 transition hover:bg-indigo-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Demo 1-Clic
              </button>
              <Link
                to="/login"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Ingresar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
