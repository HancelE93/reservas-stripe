import {
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange, getTodayISO } from '../lib/format';
import { AvailabilitySlot, Space } from '../types';

export function SpaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loginDemo } = useAuth();

  const [space, setSpace] = useState<Space | null>(null);
  const [date, setDate] = useState(getTodayISO());
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ space: Space }>(`/spaces/${id}`)
      .then((res) => setSpace(res.space))
      .catch((err) => setError(err instanceof Error ? err.message : 'Espacio no encontrado'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setSelectedHours([]);
    apiRequest<{ slots: AvailabilitySlot[] }>(`/spaces/${id}/availability?date=${date}`)
      .then((res) => setSlots(res.slots))
      .catch(() => setSlots([]));
  }, [id, date]);

  function toggleHour(hour: number) {
    setError('');
    if (selectedHours.includes(hour)) {
      if (hour === selectedHours[0] || hour === selectedHours[selectedHours.length - 1]) {
        setSelectedHours(selectedHours.filter((h) => h !== hour));
      } else {
        setSelectedHours([hour]);
      }
      return;
    }

    if (selectedHours.length === 0) {
      setSelectedHours([hour]);
      return;
    }

    const min = Math.min(...selectedHours);
    const max = Math.max(...selectedHours);
    if (hour === min - 1 || hour === max + 1) {
      setSelectedHours([...selectedHours, hour].sort((a, b) => a - b));
    } else {
      setSelectedHours([hour]);
    }
  }

  async function handleCheckout() {
    if (!space || selectedHours.length === 0) return;
    setError('');
    setSubmitting(true);
    try {
      const startHour = selectedHours[0];
      const endHour = selectedHours[selectedHours.length - 1] + 1;

      const res = await apiRequest<{ checkoutUrl: string }>('/bookings/checkout', {
        method: 'POST',
        body: JSON.stringify({
          spaceId: space.id,
          date,
          startHour,
          endHour,
        }),
      });

      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar el pago');
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-3xl bg-zinc-900" />
      </div>
    );
  }

  if (!space) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-center">
        <p className="text-zinc-400">{error || 'Espacio no encontrado'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-emerald-400">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const totalCents = selectedHours.length * space.pricePerHourCents;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/80">
            <div className="relative h-56 sm:h-80">
              <img
                src={space.imageUrl}
                alt={space.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-zinc-950/75 px-3.5 py-1 text-xs font-bold text-white backdrop-blur">
                {space.category}
              </span>
            </div>

            <div className="p-5 sm:p-7">
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {space.name}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                {space.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-5 text-xs font-medium text-zinc-300">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/60 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {space.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/60 px-3 py-1.5">
                  <Users className="h-3.5 w-3.5 text-emerald-400" />
                  Capacidad: {space.capacity} personas
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-white/10 bg-zinc-900/90 p-5 shadow-2xl sm:p-6">
            <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-3xl font-extrabold text-white">
                  {formatCurrency(space.pricePerHourCents)}
                </span>
                <span className="text-xs font-medium text-zinc-400"> / hora</span>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                Disponible
              </span>
            </div>

            <div className="mt-5">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                1. Fecha de reserva
              </label>
              <input
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-white [color-scheme:dark] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  <Clock className="h-3.5 w-3.5 text-emerald-400" />
                  2. Horarios (horas seguidas)
                </label>
                <span className="text-[11px] text-zinc-500">
                  {slots.filter((s) => s.available).length} libres
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedHours.includes(slot.hour);
                  return (
                    <button
                      key={slot.hour}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => toggleHour(slot.hour)}
                      className={`min-h-[42px] rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                        !slot.available
                          ? 'cursor-not-allowed bg-zinc-950/60 text-zinc-600 line-through'
                          : isSelected
                            ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
                            : 'border border-white/10 bg-zinc-950/70 text-zinc-300 hover:border-emerald-500/40 hover:text-white'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedHours.length > 0 && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 text-sm">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Horario elegido</span>
                  <span className="font-semibold text-white">
                    {formatHourRange(
                      selectedHours[0],
                      selectedHours[selectedHours.length - 1] + 1
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-zinc-400">
                  <span>
                    {formatCurrency(space.pricePerHourCents)} × {selectedHours.length}{' '}
                    {selectedHours.length === 1 ? 'hora' : 'horas'}
                  </span>
                  <span className="font-medium text-zinc-200">
                    {formatCurrency(totalCents)}
                  </span>
                </div>
                <div className="mt-3 flex justify-between border-t border-white/10 pt-2.5 text-base font-extrabold text-white">
                  <span>Total a pagar</span>
                  <span className="text-emerald-400">{formatCurrency(totalCents)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-300">
                {error}
              </div>
            )}

            <div className="mt-5">
              {user ? (
                <button
                  type="button"
                  disabled={selectedHours.length === 0 || submitting}
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
                >
                  <CreditCard className="h-4 w-4" />
                  {submitting
                    ? 'Creando sesión en Stripe...'
                    : 'Pagar con Stripe Checkout'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void loginDemo()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-bold text-zinc-950 shadow-sm transition hover:bg-zinc-200"
                >
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  Entrar con Demo (1 clic) para reservar
                </button>
              )}

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Pago procesado en Stripe Sandbox (sin cobros reales)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
