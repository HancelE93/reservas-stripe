export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-950/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-zinc-500 sm:flex-row sm:text-left">
        <p className="font-semibold text-zinc-700 dark:text-zinc-300">
          SportHub — Plataforma de Reservas & Pagos en Línea
        </p>
        <p>React • TypeScript • Tailwind • Node.js • PostgreSQL • Stripe Webhooks</p>
      </div>
    </footer>
  );
}
