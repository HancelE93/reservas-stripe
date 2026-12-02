export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row">
        <p className="font-medium text-slate-600">
          SportHub — Plataforma de Reservas & Pagos en Línea
        </p>
        <p>React • TypeScript • Tailwind • Node.js • PostgreSQL • Stripe Webhooks</p>
      </div>
    </footer>
  );
}
