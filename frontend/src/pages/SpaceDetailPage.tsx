import { ArrowLeft, Calendar, Clock, CreditCard, MapPin, Sparkles, Users } from 'lucide-react';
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
      // Si deselecciona un extremo o reinicia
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
      // Si elige un bloque no consecutivo, inicia nueva selección desde ese bloque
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
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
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
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a espacios
      </Link>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={space.imageUrl}
              alt={space.name}
              className="h-64 w-full object-cover sm:h-80"
            />
            <div className="p-6">
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {space.category}
              </span>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">{space.name}</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {space.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {space.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-slate-400" />
                  Capacidad: {space.capacity} personas
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-2xl font-bold text-slate-900">
                  {formatCurrency(space.pricePerHourCents)}
                </span>
                <span className="text-xs text-slate-500"> / hora</span>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                Fecha de reserva
              </label>
              <input
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Clock className="h-3.5 w-3.5 text-indigo-600" />
                Horarios disponibles (elige horas consecutivas)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedHours.includes(slot.hour);
                  return (
                    <button
                      key={slot.hour}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => toggleHour(slot.hour)}
                      className={`rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                        !slot.available
                          ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through'
                          : isSelected
                            ? 'bg-indigo-600 text-white shadow-sm'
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
              <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Horario</span>
                  <span className="font-medium text-slate-900">
                    {formatHourRange(
                      selectedHours[0],
                      selectedHours[selectedHours.length - 1] + 1
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex justify-between text-slate-600">
                  <span>Duración</span>
                  <span>{selectedHours.length} h</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span>{formatCurrency(totalCents)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="mt-5">
              {user ? (
                <button
                  type="button"
                  disabled={selectedHours.length === 0 || submitting}
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <CreditCard className="h-4 w-4" />
                  {submitting
                    ? 'Redirigiendo a Stripe...'
                    : 'Pagar con Stripe Checkout'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void loginDemo()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                  Inicia sesión Demo (1 clic) para reservar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
