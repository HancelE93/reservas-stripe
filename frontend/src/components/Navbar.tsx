import { CalendarCheck2, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, loginDemo, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = (path: string) =>
    `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-white/10 text-white font-semibold'
        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
    }`;

  const initials = user?.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500 text-zinc-950 shadow-lg shadow-emerald-500/20">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <span>
              Sport<span className="text-emerald-400">Hub</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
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

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 py-1 pl-1.5 pr-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-zinc-950">
                  {initials || 'U'}
                </span>
                <span className="text-xs font-semibold text-zinc-200">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => void loginDemo()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Demo 1-Clic
              </button>
              <Link
                to="/login"
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
              >
                Ingresar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Abrir menú"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 text-zinc-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-zinc-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/')}
            >
              Explorar espacios
            </Link>
            {user && (
              <Link
                to="/mis-reservas"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/mis-reservas')}
              >
                Mis Reservas
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-zinc-950">
                    {initials || 'U'}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-zinc-400">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Salir
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    void loginDemo();
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Demo 1-Clic
                </button>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-white py-2.5 text-center text-xs font-bold text-zinc-950"
                >
                  Ingresar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
