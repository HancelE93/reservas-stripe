import { CalendarCheck2, LogOut, Sparkles, User as UserIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, loginDemo, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-indigo-600 font-semibold'
      : 'text-slate-600 hover:text-slate-900';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
          <span>
            Sport<span className="text-indigo-600">Hub</span>
          </span>
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link to="/" className={isActive('/')}>
            Espacios
          </Link>
          {user && (
            <Link to="/mis-reservas" className={isActive('/mis-reservas')}>
              Mis Reservas
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 sm:flex">
                <UserIcon className="h-3.5 w-3.5 text-indigo-600" />
                <span>{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => void loginDemo()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Demo 1-Clic
              </button>
              <Link
                to="/login"
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Ingresar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
