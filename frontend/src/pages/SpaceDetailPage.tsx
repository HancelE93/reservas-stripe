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
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!space) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-center">
        <p className="text-slate-600">{error || 'Espacio no encontrado'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const totalCents = selectedHours.length * space.pricePerHourCents;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
            <div className="relative h-64 sm:h-80">
              <img
                src={space.imageUrl}
                alt={space.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-slate-900 shadow-xs backdrop-blur">
                {space.category}
              </span>
            </div>

            <div className="p-6 sm:p-7">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {space.name}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {space.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70">
                  <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                  {space.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70">
                  <Users className="h-3.5 w-3.5 text-indigo-600" />
                  Capacidad: {space.capacity} personas
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatCurrency(space.pricePerHourCents)}
                </span>
                <span className="text-xs font-medium text-slate-400"> / hora</span>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                Disponible hoy
              </span>
            </div>

            <div className="mt-5">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                1. Fecha de reserva
              </label>
              <input
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-indigo-600" />
                  2. Horarios (horas seguidas)
                </label>
                <span className="text-[11px] text-slate-400">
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
                      className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                        !slot.available
                          ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through'
                          : isSelected
                            ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600/20'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedHours.length > 0 && (
              <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Horario elegido</span>
                  <span className="font-semibold text-slate-900">
                    {formatHourRange(
                      selectedHours[0],
                      selectedHours[selectedHours.length - 1] + 1
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-slate-600">
                  <span>
                    {formatCurrency(space.pricePerHourCents)} × {selectedHours.length}{' '}
                    {selectedHours.length === 1 ? 'hora' : 'horas'}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(totalCents)}
                  </span>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                  <span>Total a pagar</span>
                  <span>{formatCurrency(totalCents)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mt-5">
              {user ? (
                <button
                  type="button"
                  disabled={selectedHours.length === 0 || submitting}
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                  Entrar con Demo (1 clic) para reservar
                </button>
              )}

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Pago procesado en Stripe Sandbox (sin cobros reales)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
