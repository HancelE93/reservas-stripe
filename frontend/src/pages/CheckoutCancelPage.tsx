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
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <XCircle className="mx-auto h-14 w-14 text-slate-400" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Pago cancelado</h1>
        <p className="mt-2 text-sm text-slate-600">
          No se realizó ningún cargo y el horario ha sido liberado automáticamente.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Volver a espacios
        </Link>
      </div>
    </div>
  );
}
