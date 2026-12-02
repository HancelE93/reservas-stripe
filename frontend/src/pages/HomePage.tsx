import { ArrowUpRight, CalendarCheck, Lock, MapPin, Search, ShieldCheck, Users, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { formatCurrency } from '../lib/format';
import { Space } from '../types';

const CATEGORIES = ['Todos', 'Fútbol', 'Pádel', 'Tenis', 'Básquet', 'Coworking'];

export function HomePage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const query = category !== 'Todos' ? `?category=${encodeURIComponent(category)}` : '';
    apiRequest<{ spaces: Space[] }>(`/spaces${query}`)
      .then((res) => {
        setSpaces(res.spaces);
        setError('');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Error cargando espacios'))
      .finally(() => setLoading(false));
  }, [category]);

  const filteredSpaces = spaces.filter((s) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      s.location.toLowerCase().includes(term) ||
      s.category.toLowerCase().includes(term)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 p-6 text-white shadow-xl dark:border-white/10 dark:bg-gradient-to-br dark:from-zinc-900 dark:via-[#111118] dark:to-zinc-950 sm:mb-10 sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:text-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Disponibilidad en tiempo real • Stripe Checkout
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
            Reserva canchas y espacios{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
              al instante
            </span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
            Consulta bloques disponibles por fecha, asegura tu turno sin duplicados y paga
            en Stripe Sandbox con confirmación automática por Webhook.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5 text-[11px] text-zinc-200 sm:text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Ticket digital inmediato
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              Anti-doble reserva en PostgreSQL
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              Webhooks firmados
            </span>
          </div>
        </div>
      </section>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white sm:text-xl">
            Espacios disponibles
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Elige una instalación para ver horarios libres
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cancha o sede..."
              className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 sm:w-52"
            />
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-emerald-600 text-white shadow-sm dark:bg-emerald-500 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredSpaces.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center dark:border-white/10 dark:bg-zinc-900/60">
          <CalendarCheck className="mx-auto h-10 w-10 text-zinc-400 dark:text-zinc-600" />
          <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            No se encontraron espacios con ese criterio.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSpaces.map((space) => (
            <article
              key={space.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-lg dark:border-white/10 dark:bg-zinc-900/80 dark:hover:border-emerald-500/40"
            >
              <div className="relative h-48 overflow-hidden bg-zinc-100 dark:bg-zinc-800 sm:h-52">
                <img
                  src={space.imageUrl}
                  alt={space.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/15 to-transparent" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wide text-zinc-900 backdrop-blur-md dark:border dark:border-white/15 dark:bg-zinc-950/75 dark:text-zinc-100">
                  {space.category}
                </span>
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-100">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {space.location}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-950/70 px-2 py-0.5 text-[11px] font-medium text-zinc-100 backdrop-blur">
                    <Users className="h-3 w-3 text-emerald-400" />
                    {space.capacity} pers.
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-zinc-900 transition group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                  {space.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {space.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-white/10">
                  <div>
                    <span className="text-xl font-extrabold text-zinc-900 dark:text-white">
                      {formatCurrency(space.pricePerHourCents)}
                    </span>
                    <span className="text-xs font-medium text-zinc-500"> / hora</span>
                  </div>
                  <Link
                    to={`/spaces/${space.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    Reservar
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
