import { ArrowUpRight, CalendarCheck, Lock, MapPin, ShieldCheck, Users, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { formatCurrency } from '../lib/format';
import { Space } from '../types';

const CATEGORIES = ['Todos', 'Fútbol', 'Pádel', 'Tenis', 'Coworking'];

export function HomePage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [category, setCategory] = useState('Todos');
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="relative mb-10 overflow-hidden rounded-3xl bg-slate-950 p-7 text-white shadow-xl sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Disponibilidad en tiempo real • Stripe Checkout
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.1]">
            Reserva canchas y espacios{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              sin fricción
            </span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Consulta horarios disponibles al instante, bloquea tu turno de forma segura y
            completa el pago con confirmación automática vía Webhook.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Confirmación inmediata
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              Anti-doble reserva en PostgreSQL
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              Pagos firmados con Stripe
            </span>
          </div>
        </div>
      </section>

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Espacios disponibles
          </h2>
          <p className="text-xs text-slate-500">
            Selecciona una instalación para ver horarios y reservar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200/90 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-200/80" />
          ))}
        </div>
      ) : spaces.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            No hay espacios disponibles en esta categoría.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <article
              key={space.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60"
            >
              <div className="relative h-52 overflow-hidden bg-slate-100">
                <img
                  src={space.imageUrl}
                  alt={space.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wide text-slate-900 shadow-xs backdrop-blur">
                  {space.category}
                </span>
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-white/90">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {space.location}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/60 px-2 py-0.5 text-[11px] font-medium backdrop-blur">
                    <Users className="h-3 w-3" />
                    {space.capacity} pers.
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-slate-900 transition group-hover:text-indigo-600">
                  {space.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500">
                  {space.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="text-xl font-extrabold text-slate-900">
                      {formatCurrency(space.pricePerHourCents)}
                    </span>
                    <span className="text-xs font-medium text-slate-400"> / hora</span>
                  </div>
                  <Link
                    to={`/spaces/${space.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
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
