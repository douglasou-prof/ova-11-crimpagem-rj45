import { Check } from 'lucide-react'
import { PALETTE, WIRES, wireBackground, type WireId } from './wires'

type Props = {
  used: (WireId | null)[]
  selected: WireId | null
  disabled: boolean
  onPick: (wire: WireId) => void
}

export function WirePalette({ used, selected, disabled, onPick }: Props) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {PALETTE.map((id) => {
          const wire = WIRES[id]
          const at = used.indexOf(id)
          const isUsed = at >= 0
          const isSelected = selected === id

          return (
            <button
              key={id}
              type="button"
              onClick={() => onPick(id)}
              draggable={!disabled && !isUsed}
              onDragStart={(event) => {
                if (disabled || isUsed) return
                event.dataTransfer.setData('text/ova-wire', id)
                event.dataTransfer.effectAllowed = 'copy'
              }}
              aria-pressed={isSelected}
              aria-label={`Fio ${wire.nome}${isUsed ? `, já encaixado na posição ${at + 1}` : ''}${
                isSelected ? ', selecionado' : ''
              }`}
              className={`group flex items-center gap-2 rounded-xl border-2 p-2 text-left transition focus-visible:z-10 ${
                isSelected
                  ? 'border-brand-500 bg-brand-50 shadow-lift'
                  : isUsed
                    ? 'border-slate-200 bg-slate-50'
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft'
              }`}
            >
              <span
                className="h-8 w-10 shrink-0 rounded-md border border-slate-300 shadow-sm sm:h-9 sm:w-12"
                style={{ backgroundImage: wireBackground(wire) }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-extrabold leading-tight text-slate-800 sm:text-xs">
                  {wire.nome}
                </span>
                <span className="block text-[10px] font-semibold text-slate-500">
                  {isUsed ? `Posição ${at + 1}` : `Par ${wire.par}`}
                </span>
              </span>
              {isUsed || isSelected ? (
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                    isSelected ? 'bg-brand-600 text-white' : 'bg-emerald-100 text-emerald-700'
                  }`}
                  aria-hidden="true"
                >
                  <Check size={12} strokeWidth={3} />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      <p className="mt-2 text-[11px] font-semibold text-slate-500">
        Clique no fio e depois na posição — ou arraste o fio até o conector. Clique em um fio já encaixado para
        retirá-lo; com um fio selecionado, clicar em uma posição ocupada troca os dois de lugar.
      </p>
    </div>
  )
}
