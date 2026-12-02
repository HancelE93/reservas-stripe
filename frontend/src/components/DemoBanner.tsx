import { CreditCard } from 'lucide-react';

export function DemoBanner() {
  return (
    <div className="border-b border-indigo-100 bg-indigo-50/80 px-4 py-2 text-xs text-indigo-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <CreditCard className="h-3.5 w-3.5 text-indigo-600" />
          Modo Sandbox Stripe (sin cobros reales):
        </span>
        <span>
          Tarjeta de prueba:{' '}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-indigo-700">
            4242 4242 4242 4242
          </code>
        </span>
        <span>
          Fecha: <code className="rounded bg-white px-1 py-0.5 font-mono">12/30</code> • CVC:{' '}
          <code className="rounded bg-white px-1 py-0.5 font-mono">123</code>
        </span>
      </div>
    </div>
  );
}
