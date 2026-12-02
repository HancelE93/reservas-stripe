import { Calendar, CheckCircle2, Clock, Ticket, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange } from '../lib/format';
import { Booking, BookingStatus } from '../types';

const STATUS_BADGE: Record<BookingStatus, { label: string; classes: string }> = {
  CONFIRMED: {
    label: 'Confirmada',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  },
  PENDING: {
    label: 'Pendiente de pago',
    classes: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  },
  CANCELLED: {
    label: 'Cancelada',
    classes: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  },
  EXPIRED: {
    label: 'Expirada',
    classes: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  },
};

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ bookings: Booking[] }>('/bookings/me')
      .then((res) => setBookings(res.bookings))
      .catch((err) => setError(err instanceof Error ? err.message : 'Error cargando reservas'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mis Reservas</h1>
          <p className="text-sm text-slate-600">
            Historial de reservas y estado de confirmación por Stripe Webhook.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Nueva reserva
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-medium text-slate-700">Aún no tienes reservas</p>
          <Link
            to="/"
            className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:underline"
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
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={booking.space.imageUrl}
                    alt={booking.space.name}
                    className="hidden h-20 w-24 rounded-xl object-cover sm:block"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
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
                    <h2 className="mt-1 text-base font-bold text-slate-900">
                      {booking.space.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-500">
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

                <div className="text-left sm:text-right">
                  <div className="text-lg font-bold text-slate-900">
                    {formatCurrency(booking.totalCents)}
                  </div>
                  {booking.payment && (
                    <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                      Stripe: {booking.payment.stripePaymentIntentId.slice(0, 18)}...
                    </div>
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
