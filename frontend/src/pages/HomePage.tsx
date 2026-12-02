import { MapPin, Users } from 'lucide-react';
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
      <section className="mb-8 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-10">
        <span className="inline-block rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
          Disponibilidad en tiempo real + Stripe Checkout
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
          Reserva canchas y espacios en segundos
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Elige tu horario disponible, paga de forma segura con Stripe Sandbox y recibe tu
          comprobante de reserva al instante.
        </p>
      </section>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === cat
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : spaces.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          No hay espacios disponibles en esta categoría.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <article
              key={space.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={space.imageUrl}
                  alt={space.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                  {space.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-bold text-slate-900">{space.name}</h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-600">
                  {space.description}
                </p>

                <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {space.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    Hasta {space.capacity} pers.
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="text-lg font-bold text-slate-900">
                      {formatCurrency(space.pricePerHourCents)}
                    </span>
                    <span className="text-xs text-slate-500"> / hora</span>
                  </div>
                  <Link
                    to={`/spaces/${space.id}`}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Reservar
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
