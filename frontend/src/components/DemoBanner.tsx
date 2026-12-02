import { Check, Copy, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export function DemoBanner() {
  const [copied, setCopied] = useState(false);

  function copyCard() {
    navigator.clipboard.writeText('4242424242424242');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="border-b border-zinc-200 bg-zinc-900 px-3 py-2 text-[11px] text-zinc-300 dark:border-white/10 dark:bg-zinc-950/90 sm:px-4 sm:text-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Stripe Sandbox
        </span>

        <span className="hidden text-zinc-700 sm:inline">|</span>

        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline">Tarjeta prueba:</span>
          <button
            type="button"
            onClick={copyCard}
            title="Copiar número de tarjeta"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-white transition hover:border-emerald-500/40 hover:bg-zinc-700"
          >
            <span>4242 4242 4242 4242</span>
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3 text-zinc-400" />
            )}
          </button>
          {copied && <span className="font-medium text-emerald-400">¡Copiada!</span>}
        </div>

        <span className="text-zinc-400">
          Exp: <code className="font-mono text-zinc-200">12/30</code> • CVC:{' '}
          <code className="font-mono text-zinc-200">123</code>
        </span>
      </div>
    </div>
  );
}
