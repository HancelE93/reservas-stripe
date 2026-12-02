import { XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export function CheckoutCancelPage() {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking_id');

  useEffect(() => {
    if (!bookingId) return;
    apiRequest(`/bookings/${encodeURIComponent(bookingId)}/cancel`, {
      method: 'PATCH',
    }).catch(() => {});
  }, [bookingId]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-3xl border border-white/10 bg-zinc-900 p-8 shadow-2xl">
        <XCircle className="mx-auto h-14 w-14 text-zinc-500" />
        <h1 className="mt-3 text-xl font-bold text-white">Pago cancelado</h1>
        <p className="mt-2 text-sm text-zinc-400">
          No se realizó ningún cargo y el horario ha sido liberado automáticamente.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
        >
          Volver a espacios
        </Link>
      </div>
    </div>
  );
}
