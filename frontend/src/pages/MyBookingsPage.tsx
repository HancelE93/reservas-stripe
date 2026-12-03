import { Calendar, Check, CheckCircle2, Clock, Copy, Plus, Ticket, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange } from '../lib/format';
import { Booking, BookingStatus } from '../types';

const STATUS_BADGE: Record<BookingStatus, { label: string; classes: string }> = {
  CONFIRMED: {
    label: 'Confirmada',
    classes:
      'border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  PENDING: {
    label: 'Pendiente de pago',
    classes:
      'border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  },
  CANCELLED: {
    label: 'Cancelada',
    classes:
      'border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
  },
  EXPIRED: {
    label: 'Expirada',
    classes:
      'border-red-500/30 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  },
};

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ bookings: Booking[] }>('/bookings/me')
      .then((res) => setBookings(res.bookings))
      .catch((err) => setError(err instanceof Error ? err.message : 'Error cargando reservas'))
      .finally(() => setLoading(false));
  }, []);

  function copyCode(id: string, code: string) {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function handleCancel(booking: Booking) {
    if (
      booking.status === 'CONFIRMED' &&
      !window.confirm(
        '¿Seguro que deseas cancelar esta reserva confirmada? Se procesará un reembolso en Stripe Sandbox y se liberará el horario.'
      )
    ) {
      return;
    }

    setCancellingId(booking.id);
    try {
      const res = await apiRequest<{ booking: Booking }>(
        `/bookings/${booking.id}/cancel`,
        { method: 'PATCH' }
      );
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? res.booking : b))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar la reserva');
    } finally {
      setCancellingId(null);
    }
  }

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const totalConfirmedCents = bookings
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((acc, b) => acc + b.totalCents, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Mis Reservas
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Historial y confirmación automática vía Stripe Webhook.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Nueva reserva
        </Link>
      </div>

      {!loading && bookings.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total reservas
            </p>
            <p className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Confirmadas
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {confirmedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total pagado
            </p>
            <p className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(totalConfirmedCents)}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-12 text-center dark:border-white/10 dark:bg-zinc-900/70">
          <Ticket className="mx-auto h-12 w-12 text-zinc-400 dark:text-zinc-600" />
          <p className="mt-3 text-base font-bold text-zinc-900 dark:text-white">
            Aún no tienes reservas
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Elige un espacio y prueba el flujo completo de pago en Stripe Sandbox.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            Explorar espacios disponibles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const badge = STATUS_BADGE[booking.status];
            return (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs transition hover:shadow-md dark:border-white/10 dark:bg-zinc-900/80 dark:hover:border-white/20 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={booking.space.imageUrl}
                    alt={booking.space.name}
                    className="hidden h-20 w-24 rounded-xl object-cover sm:block"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyCode(booking.id, booking.bookingCode)}
                        title="Copiar código"
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                      >
                        {booking.bookingCode}
                        {copiedId === booking.id ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                      >
                        {booking.status === 'CONFIRMED' && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {booking.status === 'CANCELLED' && (
                          <XCircle className="h-3 w-3" />
                        )}
                        {badge.label}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-bold text-zinc-900 dark:text-white">
                      {booking.space.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {booking.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatHourRange(booking.startHour, booking.endHour)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-between border-t border-zinc-100 pt-3 text-left dark:border-white/10 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 sm:text-right">
                  <div>
                    <div className="text-xl font-extrabold text-zinc-900 dark:text-white">
                      {formatCurrency(booking.totalCents)}
                    </div>
                    {booking.payment && (
                      <div className="mt-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                        {booking.payment.status === 'REFUNDED'
                          ? 'Reembolsado en Stripe'
                          : `${booking.payment.stripePaymentIntentId.slice(0, 20)}...`}
                      </div>
                    )}
                  </div>
                  {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking)}
                      className="mt-0 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20 sm:mt-2"
                    >
                      {cancellingId === booking.id
                        ? 'Procesando...'
                        : booking.status === 'CONFIRMED'
                          ? 'Cancelar y reembolsar'
                          : 'Cancelar'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
