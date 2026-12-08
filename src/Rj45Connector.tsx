import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { WIRES, wireBackground, type Standard, type WireId } from './wires'

type Props = {
  slots: (WireId | null)[]
  selected: WireId | null
  pinOk: boolean[] | null
  testingIndex: number | null
  disabled: boolean
  standard: Standard
  onSlotClick: (index: number) => void
  onDropWire: (wire: WireId, index: number) => void
  onMoveSlot: (from: number, to: number) => void
}

export function Rj45Connector({
  slots,
  selected,
  pinOk,
  testingIndex,
  disabled,
  standard,
  onSlotClick,
  onDropWire,
  onMoveSlot,
}: Props) {
  const [over, setOver] = useState<number | null>(null)
  const approved = pinOk !== null && pinOk.every(Boolean)

  return (
    <div className={`relative mx-auto w-full max-w-xl ${approved ? 'pt-7' : ''}`}>
      {approved ? (
        <span className="animate-pop absolute right-1 top-0 z-10 rotate-3 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-2 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm sm:text-[10px]">
          Crimpado · aprovado
        </span>
      ) : null}

      <div
        className="relative rounded-[22px] border-[5px] border-slate-700 bg-gradient-to-b from-slate-100 via-slate-200 to-slate-400 p-2 shadow-lift sm:p-3"
        role="group"
        aria-label={`Conector RJ-45 no padrão T568${standard}`}
      >
        <div className="mb-1.5 flex items-center justify-between px-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-slate-500">
          <span>Vista frontal</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-white">T568{standard}</span>
        </div>

        {/* contatos dourados */}
        <div className="grid grid-cols-8 gap-1 sm:gap-1.5" aria-hidden="true">
          {slots.map((_, index) => (
            <div
              key={index}
              className="mx-auto h-1.5 w-3/4 rounded-[2px] bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600"
            />
          ))}
        </div>

        {/* cavidades numeradas */}
        <div className="mt-1 grid grid-cols-8 gap-1 sm:gap-1.5">
          {slots.map((wire, index) => {
            const status = pinOk ? (pinOk[index] ? 'ok' : 'bad') : null
            const isTarget = !wire && selected !== null
            const ring =
              status === 'bad'
                ? 'border-rose-500 ring-2 ring-rose-300/80'
                : status === 'ok'
                  ? 'border-emerald-400 ring-2 ring-emerald-300/80'
                  : testingIndex === index
                    ? 'animate-pulse border-amber-400 ring-2 ring-amber-300'
                    : over === index
                      ? 'border-brand-400 ring-2 ring-brand-300'
                      : isTarget
                        ? 'border-brand-400 border-dashed'
                        : 'border-slate-600'

            return (
              <button
                key={index}
                type="button"
                onClick={() => onSlotClick(index)}
                draggable={Boolean(wire) && !disabled}
                onDragStart={(event) => {
                  if (!wire || disabled) return
                  event.dataTransfer.setData('text/ova-slot', String(index))
                  event.dataTransfer.effectAllowed = 'move'
                }}
                onDragOver={(event) => {
                  if (disabled) return
                  event.preventDefault()
                  setOver(index)
                }}
                onDragLeave={() => setOver((value) => (value === index ? null : value))}
                onDrop={(event) => {
                  event.preventDefault()
                  setOver(null)
                  if (disabled) return
                  const wireId = event.dataTransfer.getData('text/ova-wire') as WireId
                  const from = event.dataTransfer.getData('text/ova-slot')
                  if (wireId && WIRES[wireId]) onDropWire(wireId, index)
                  else if (from !== '') onMoveSlot(Number(from), index)
                }}
                aria-label={`Posição ${index + 1} do conector${
                  wire ? `, fio ${WIRES[wire].nome}` : ', vazia'
                }${status === 'bad' ? ', pino com erro no teste' : status === 'ok' ? ', pino correto' : ''}`}
                title={wire ? `Posição ${index + 1}: ${WIRES[wire].nome}` : `Posição ${index + 1} vazia`}
                className={`relative h-20 w-full rounded-md border-2 bg-slate-900 shadow-inner transition-all duration-200 focus-visible:z-10 sm:h-28 ${ring}`}
              >
                {wire ? (
                  <>
                    <span
                      className="absolute inset-1 rounded-sm shadow-sm"
                      style={{ backgroundImage: wireBackground(WIRES[wire]) }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded bg-white/95 px-0.5 text-[8px] font-black leading-tight text-slate-700 sm:px-1 sm:text-[9px]"
                      aria-hidden="true"
                    >
                      {WIRES[wire].sigla}
                    </span>
                  </>
                ) : (
                  <span className="absolute inset-1 grid place-items-center rounded-sm border border-dashed border-slate-600 text-slate-500">
                    <Plus size={13} aria-hidden="true" />
                  </span>
                )}

                {status === 'ok' ? (
                  <span
                    className="absolute -right-1 -top-2 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white shadow"
                    aria-hidden="true"
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : null}
                {status === 'bad' ? (
                  <span
                    className="absolute -right-1 -top-2 grid h-5 w-5 place-items-center rounded-full bg-rose-500 text-white shadow"
                    aria-hidden="true"
                  >
                    <X size={12} strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* números dos pinos */}
        <div className="mt-1.5 grid grid-cols-8 gap-1 sm:gap-1.5" aria-hidden="true">
          {slots.map((_, index) => (
            <span key={index} className="text-center text-[10px] font-black text-slate-600 sm:text-xs">
              {index + 1}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto h-3 w-20 rounded-b-lg bg-slate-700" aria-hidden="true" />
      <p className="mt-1 text-center text-[11px] font-semibold text-slate-500">
        Trava para baixo · pinos 1 a 8 da esquerda para a direita
      </p>
    </div>
  )
}
