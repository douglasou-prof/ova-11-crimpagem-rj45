import { Activity, CheckCircle2, ShieldAlert } from 'lucide-react'
import type { TestResult } from './types'

export type LedState = 'off' | 'ok' | 'bad' | 'testing'

const LED_CLASS: Record<LedState, string> = {
  off: 'border-slate-700 bg-slate-800',
  ok: 'border-emerald-200 bg-emerald-400 shadow-[0_0_14px_2px_rgba(52,211,153,0.7)]',
  bad: 'border-rose-200 bg-rose-500 shadow-[0_0_14px_2px_rgba(244,63,94,0.7)]',
  testing: 'animate-pulse border-amber-200 bg-amber-300 shadow-[0_0_12px_2px_rgba(252,211,77,0.6)]',
}

export function Tester({
  leds,
  testingIndex,
  result,
  testing,
}: {
  leds: LedState[]
  testingIndex: number | null
  result: TestResult | null
  testing: boolean
}) {
  const status = testing
    ? `Testando pino ${(testingIndex ?? 0) + 1} de 8…`
    : result
      ? result.ok
        ? 'Cabo aprovado: 8 pinos corretos.'
        : `Falha no teste: ${8 - result.correctCount} pino(s) com problema.`
      : 'Aguardando teste. Monte o conector e clique em testar.'

  const StatusIcon = testing ? Activity : result?.ok ? CheckCircle2 : result ? ShieldAlert : Activity
  const statusColor = testing
    ? 'text-amber-200'
    : result?.ok
      ? 'text-emerald-300'
      : result
        ? 'text-rose-300'
        : 'text-slate-400'

  return (
    <div>
      <div className="rounded-2xl bg-slate-900 p-3 text-white shadow-lift">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            <Activity size={12} aria-hidden="true" /> Testador de cabo
          </span>
          <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            RJ-45 · 8P
          </span>
        </div>

        <div className="mt-3 grid grid-cols-8 gap-1 sm:gap-1.5" aria-hidden="true">
          {leds.map((state, index) => (
            <div key={index} className="flex flex-col items-center gap-1">
              <span className={`h-5 w-5 rounded-full border-2 transition-all duration-200 sm:h-6 sm:w-6 ${LED_CLASS[state]}`} />
              <span className="text-[9px] font-bold text-slate-400">{index + 1}</span>
            </div>
          ))}
        </div>

        <p
          className={`mt-3 flex items-start gap-1.5 text-[11px] font-bold leading-snug ${statusColor}`}
          aria-live={testing ? 'off' : 'polite'}
        >
          <StatusIcon size={14} className={`mt-0.5 shrink-0 ${testing ? 'animate-pulse' : ''}`} aria-hidden="true" />
          <span>{status}</span>
        </p>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-500">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" /> pino correto
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" /> fio errado
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" /> testando
        </span>
      </div>
    </div>
  )
}
