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
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-zinc-400">
        Verificando confirmación de pago con Stripe...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-400">{error || 'Reserva no encontrada'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-emerald-400">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const isConfirmed = booking.status === 'CONFIRMED';

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:py-12">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 shadow-2xl">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            {isConfirmed ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            ) : (
              <Clock className="h-8 w-8 text-amber-400" />
            )}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            {isConfirmed ? '¡Reserva Confirmada!' : 'Pago recibido en Stripe'}
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
            {isConfirmed
              ? 'Validado automáticamente mediante Webhook firmado de Stripe.'
              : 'Esperando confirmación del webhook (en local usa Stripe CLI).'}
          </p>
        </div>

        <div className="border-y border-dashed border-white/15 bg-zinc-950/60 px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Ticket className="h-4 w-4 text-emerald-400" />
              Código de acceso
            </span>
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-sm font-bold text-emerald-300">
              {booking.bookingCode}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-400">Espacio</dt>
              <dd className="text-right font-bold text-white">{booking.space.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Ubicación</dt>
              <dd className="font-medium text-zinc-200">{booking.space.location}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Fecha</dt>
              <dd className="font-medium text-white">{booking.date}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Horario</dt>
              <dd className="font-medium text-white">
                {formatHourRange(booking.startHour, booking.endHour)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base">
              <dt className="font-bold text-zinc-300">Total</dt>
              <dd className="font-extrabold text-emerald-400">
                {formatCurrency(booking.totalCents)}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/mis-reservas"
              className="flex-1 rounded-xl bg-emerald-500 py-3 text-center text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              Ver mis reservas
            </Link>
            <Link
              to="/"
              className="flex-1 rounded-xl border border-white/10 bg-zinc-950 py-3 text-center text-xs font-bold text-zinc-200 transition hover:bg-zinc-800"
            >
              Volver al catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
