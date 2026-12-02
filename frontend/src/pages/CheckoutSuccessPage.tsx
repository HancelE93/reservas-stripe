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

        // Si el webhook aún tarda unos milisegundos en llegar, reintenta brevemente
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          {isConfirmed ? (
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          ) : (
            <Clock className="mx-auto h-14 w-14 text-amber-500" />
          )}
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {isConfirmed ? '¡Reserva Confirmada!' : 'Pago recibido, procesando webhook...'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isConfirmed
              ? 'Tu pago fue validado por el Webhook de Stripe.'
              : 'Si estás probando en local, asegúrate de tener Stripe CLI escuchando el webhook.'}
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <Ticket className="h-4 w-4 text-indigo-600" />
              Código de ticket
            </span>
            <span className="font-mono text-base font-bold text-indigo-700">
              {booking.bookingCode}
            </span>
          </div>

          <dl className="mt-3 space-y-2">
            <div className="flex justify-between">
              <dt className="text-slate-500">Espacio</dt>
              <dd className="font-semibold text-slate-900">{booking.space.name}</dd>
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
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <dt className="font-semibold text-slate-700">Total pagado</dt>
              <dd className="font-bold text-slate-900">
                {formatCurrency(booking.totalCents)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex gap-3">
          <Link
            to="/mis-reservas"
            className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Ver mis reservas
          </Link>
          <Link
            to="/"
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
