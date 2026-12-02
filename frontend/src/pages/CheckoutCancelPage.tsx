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
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:shadow-2xl">
        <XCircle className="mx-auto h-14 w-14 text-zinc-400 dark:text-zinc-500" />
        <h1 className="mt-3 text-xl font-bold text-zinc-900 dark:text-white">
          Pago cancelado
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          No se realizó ningún cargo y el horario ha sido liberado automáticamente.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          Volver a espacios
        </Link>
      </div>
    </div>
  );
}
