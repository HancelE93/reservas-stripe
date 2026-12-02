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
    <div className="border-b border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Stripe Sandbox Mode
        </span>

        <span className="hidden text-slate-600 sm:inline">|</span>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Tarjeta prueba:</span>
          <button
            type="button"
            onClick={copyCard}
            title="Copiar número de tarjeta"
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-800/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-white ring-1 ring-slate-700 transition hover:bg-slate-700"
          >
            <span>4242 4242 4242 4242</span>
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3 text-slate-400" />
            )}
          </button>
          {copied && <span className="text-[11px] text-emerald-400">¡Copiada!</span>}
        </div>

        <span className="text-slate-400">
          Exp: <code className="font-mono text-slate-200">12/30</code> • CVC:{' '}
          <code className="font-mono text-slate-200">123</code>
        </span>
      </div>
    </div>
  );
}
