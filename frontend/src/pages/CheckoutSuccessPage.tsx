import { CheckCircle2, Clock, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange } from '../lib/format';
import { Booking } from '../types';

export function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setError('No se encontró el identificador de sesión de Stripe.');
      setLoading(false);
      return;
    }

    let attempts = 0;
    let timer: number | undefined;

    const fetchBooking = async () => {
      try {
        const res = await apiRequest<{ booking: Booking }>(
          `/bookings/session/${encodeURIComponent(sessionId)}`
        );
        setBooking(res.booking);
        setLoading(false);

        if (res.booking.status === 'PENDING' && attempts < 5) {
          attempts += 1;
          timer = window.setTimeout(fetchBooking, 1500);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error consultando la reserva');
        setLoading(false);
      }
    };

    void fetchBooking();
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-slate-600">
        Verificando confirmación de pago con Stripe...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-600">{error || 'Reserva no encontrada'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const isConfirmed = booking.status === 'CONFIRMED';

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
        <div className="bg-slate-950 p-6 text-center text-white sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            {isConfirmed ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            ) : (
              <Clock className="h-8 w-8 text-amber-400" />
            )}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">
            {isConfirmed ? '¡Reserva Confirmada!' : 'Pago recibido en Stripe'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
            {isConfirmed
              ? 'Validado automáticamente mediante Webhook firmado de Stripe.'
              : 'Esperando confirmación del webhook (si estás en local, usa Stripe CLI).'}
          </p>
        </div>

        <div className="relative border-b border-dashed border-slate-300 bg-slate-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Ticket className="h-4 w-4 text-indigo-600" />
              Código de acceso
            </span>
            <span className="rounded-lg bg-indigo-100 px-3 py-1 font-mono text-sm font-bold text-indigo-700">
              {booking.bookingCode}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Espacio</dt>
              <dd className="font-bold text-slate-900">{booking.space.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Ubicación</dt>
              <dd className="font-medium text-slate-700">{booking.space.location}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Fecha</dt>
              <dd className="font-medium text-slate-900">{booking.date}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Horario</dt>
              <dd className="font-medium text-slate-900">
                {formatHourRange(booking.startHour, booking.endHour)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
              <dt className="font-bold text-slate-700">Total</dt>
              <dd className="font-extrabold text-slate-900">
                {formatCurrency(booking.totalCents)}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex gap-3">
            <Link
              to="/mis-reservas"
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-center text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700"
            >
              Ver mis reservas
            </Link>
            <Link
              to="/"
              className="flex-1 rounded-xl border border-slate-200 py-3 text-center text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Volver al catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
