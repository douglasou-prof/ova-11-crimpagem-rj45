import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Cable,
  Check,
  Eye,
  ListChecks,
  Plug,
  Sparkles,
  Trash2,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { ovaConfig } from './ova.config'
import { Rj45Connector } from './Rj45Connector'
import { Tester, type LedState } from './Tester'
import type { TestResult } from './types'
import { WirePalette } from './WirePalette'
import {
  PAIR_POSITIONS,
  PAIR_NAMES,
  STANDARDS,
  WIRES,
  listPins,
  pairInfo,
  wireBackground,
  type Standard,
  type WireId,
} from './wires'

type Slots = (WireId | null)[]
type Message = { status: 'correct' | 'wrong' | 'info'; title: string; text: ReactNode }

const STANDARD_KEYS: Standard[] = ['A', 'B']
const TOTAL_POINTS = 40

const emptySlots = (): Slots => Array<WireId | null>(8).fill(null)

const CRIMP_STEPS = [
  {
    titulo: 'Decapar o cabo',
    texto: 'Retire cerca de 2 cm da capa externa sem ferir os fios e separe os quatro pares trançados.',
  },
  {
    titulo: 'Ordenar os fios',
    texto: 'Alinhe os oito fios no padrão escolhido (A ou B), bem retos e sem cruzar nenhum.',
  },
  {
    titulo: 'Inserir no conector',
    texto: 'Corte as pontas retas e empurre até o fundo do conector. Confira a ordem olhando pela lateral.',
  },
  {
    titulo: 'Crimpar e testar',
    texto: 'Aperte a crimpadora uma única vez e passe no testador: os LEDs 1 a 8 devem acender em sequência.',
  },
]

function WireSwatch({ id, className = '' }: { id: WireId; className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-6 shrink-0 rounded border border-slate-300 ${className}`}
      style={{ backgroundImage: wireBackground(WIRES[id]) }}
      title={WIRES[id].nome}
      aria-hidden="true"
    />
  )
}

export default function App() {
  const [standard, setStandard] = useState<Standard>('B')
  const [slots, setSlots] = useState<Record<Standard, Slots>>({ A: emptySlots(), B: emptySlots() })
  const [selected, setSelected] = useState<WireId | null>(null)
  const [test, setTest] = useState<{ index: number; results: boolean[] } | null>(null)
  const [result, setResult] = useState<TestResult | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [score, setScore] = useState(0)
  const [completed, setCompleted] = useState<Standard[]>([])
  const [attempts, setAttempts] = useState<Record<Standard, number>>({ A: 0, B: 0 })
  const [revealed, setRevealed] = useState<Record<Standard, boolean>>({ A: false, B: false })

  const current = slots[standard]
  const target = STANDARDS[standard].ordem
  const filled = current.filter(Boolean).length
  const testing = test !== null

  const pinOk = useMemo(
    () => (result ? current.map((wire, index) => wire === target[index]) : null),
    [result, current, target],
  )

  const updateSlots = (next: Slots) => setSlots((prev) => ({ ...prev, [standard]: next }))

  const changeStandard = (next: Standard) => {
    if (testing || next === standard) return
    setStandard(next)
    setSelected(null)
    setResult(null)
    setMessage(null)
  }

  const placeWire = (index: number, wire: WireId) => {
    setSlots((prev) => {
      const next = [...prev[standard]]
      const from = next.indexOf(wire)
      if (from >= 0 && from !== index) next[from] = next[index]
      next[index] = wire
      return { ...prev, [standard]: next }
    })
    setResult(null)
    setMessage(null)
  }

  const handleSlotClick = (index: number) => {
    if (testing) return
    const wire = current[index]

    if (wire) {
      if (selected) {
        placeWire(index, selected)
        setSelected(null)
        return
      }
      const next = [...current]
      next[index] = null
      updateSlots(next)
      setSelected(wire)
      setResult(null)
      setMessage({
        status: 'info',
        title: `Fio ${WIRES[wire].nome} retirado da posição ${index + 1}`,
        text: 'Ele está selecionado: clique em outra posição para encaixá-lo de novo.',
      })
      return
    }

    if (!selected) {
      setMessage({
        status: 'info',
        title: 'Escolha um fio primeiro',
        text: 'Clique em um fio da paleta (ou arraste-o) e depois clique na posição vazia do conector.',
      })
      return
    }

    placeWire(index, selected)
    setSelected(null)
  }

  const handlePickWire = (wire: WireId) => {
    if (testing) return
    const at = current.indexOf(wire)

    if (at >= 0) {
      setResult(null)
      if (selected === wire) {
        setSelected(null)
        setMessage(null)
        return
      }
      setSelected(wire)
      setMessage({
        status: 'info',
        title: `Fio ${WIRES[wire].nome} selecionado (posição ${at + 1})`,
        text: 'Clique em outra posição do conector para movê-lo. Se a posição já tiver um fio, os dois trocam de lugar. Para retirar um fio, clique nele sem ter outro selecionado.',
      })
      return
    }

    setSelected((prev) => (prev === wire ? null : wire))
    setResult(null)
    setMessage(null)
  }

  const moveSlot = (from: number, to: number) => {
    if (testing || from === to || Number.isNaN(from)) return
    setSlots((prev) => {
      const next = [...prev[standard]]
      ;[next[from], next[to]] = [next[to], next[from]]
      return { ...prev, [standard]: next }
    })
    setResult(null)
    setMessage(null)
  }

  const finishTest = (results: boolean[]) => {
    const wrongPins = results.flatMap((ok, index) => (ok ? [] : [index + 1]))
    const correctCount = 8 - wrongPins.length
    const attempt = attempts[standard] + 1
    const other: Standard = standard === 'A' ? 'B' : 'A'
    const isOtherStandard = current.every((wire, index) => wire === STANDARDS[other].ordem[index])

    setResult({ ok: wrongPins.length === 0, wrongPins, correctCount })
    setAttempts((prev) => ({ ...prev, [standard]: attempt }))

    if (wrongPins.length === 0) {
      if (!completed.includes(standard)) {
        const points = revealed[standard] ? 5 : Math.max(5, 20 - (attempt - 1) * 5)
        setScore((value) => value + points)
        setCompleted((value) => [...value, standard])
        setMessage({
          status: 'correct',
          title: `Cabo aprovado! +${points} pontos`,
          text: (
            <>
              Os oito LEDs ficaram verdes: os pares trançados estão no lugar certo e o cabo está no padrão{' '}
              <strong>T568{standard}</strong>. Lembre-se: o par azul fica nas posições 4–5 e o marrom nas 7–8; a
              diferença entre A e B está na troca entre o par verde e o laranja. Confira o comparativo logo abaixo.
            </>
          ),
        })
      } else {
        setMessage({
          status: 'correct',
          title: 'Cabo aprovado de novo!',
          text: `Montagem correta no padrão T568${standard}. Esse padrão já havia sido concluído, então os pontos não somam outra vez.`,
        })
      }
      return
    }

    setMessage({
      status: 'wrong',
      title: `Teste reprovado: ${correctCount} de 8 pinos corretos`,
      text: (
        <>
          Os LEDs vermelhos marcam {listPins(wrongPins)}. Corrija essas posições e teste novamente.{' '}
          {isOtherStandard ? (
            <>
              Repare: a sequência está perfeita, mas no padrão <strong>T568{other}</strong>. Troque todos os fios ou
              mude o padrão do seletor.
            </>
          ) : wrongPins.length === 2 ? (
            <>Pode ser que dois fios estejam trocados entre si — confira o par trançado dessas duas posições.</>
          ) : wrongPins.length >= 6 ? (
            <>Reveja a sequência desde o pino 1: comece pelos pares verde e laranja, que mudam de lugar entre A e B.</>
          ) : (
            <>Confira se cada fio branco está junto do seu par colorido.</>
          )}
        </>
      ),
    })
  }

  const finishRef = useRef(finishTest)
  useEffect(() => {
    finishRef.current = finishTest
  })

  useEffect(() => {
    if (!test) return
    const id = window.setTimeout(() => {
      if (test.index + 1 >= 8) {
        finishRef.current(test.results)
        setTest(null)
      } else {
        setTest({ ...test, index: test.index + 1 })
      }
    }, 360)
    return () => window.clearTimeout(id)
  }, [test])

  const handleTest = () => {
    if (testing) return
    const empty = 8 - filled
    if (empty > 0) {
      setMessage({
        status: 'info',
        title: 'Conector incompleto',
        text: `Ainda faltam ${empty} ${empty === 1 ? 'fio' : 'fios'} no conector. Encaixe os oito antes de fechar e testar.`,
      })
      return
    }
    const results = current.map((wire, index) => wire === target[index])
    setResult(null)
    setMessage(null)
    setSelected(null)
    setTest({ index: 0, results })
  }

  const showAnswer = () => {
    if (testing) return
    updateSlots([...target])
    setRevealed((prev) => ({ ...prev, [standard]: true }))
    setSelected(null)
    setResult(null)
    setMessage({
      status: 'info',
      title: `Gabarito aplicado: T568${standard}`,
      text: `Os oito fios foram posicionados na sequência correta do padrão T568${standard}. Use o testador para ver os LEDs e observe como os pares se distribuem. Como o gabarito foi revelado, esta montagem vale 5 pontos.`,
    })
  }

  const clearConnector = () => {
    if (testing) return
    updateSlots(emptySlots())
    setSelected(null)
    setResult(null)
    setMessage(null)
  }

  const restart = () => {
    setTest(null)
    setStandard('B')
    setSlots({ A: emptySlots(), B: emptySlots() })
    setSelected(null)
    setResult(null)
    setMessage(null)
    setScore(0)
    setCompleted([])
    setAttempts({ A: 0, B: 0 })
    setRevealed({ A: false, B: false })
  }

  const leds: LedState[] = Array.from({ length: 8 }, (_, index) => {
    if (!test) {
      if (!result) return 'off'
      return current[index] === target[index] ? 'ok' : 'bad'
    }
    if (index < test.index) return test.results[index] ? 'ok' : 'bad'
    if (index === test.index) return 'testing'
    return 'off'
  })

  const unlocked = completed.length > 0

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">
            <Cable size={13} aria-hidden="true" /> Infraestrutura de Redes
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={TOTAL_POINTS} />
          <span className="chip bg-slate-100 text-slate-700">
            <Trophy size={13} aria-hidden="true" /> Padrões aprovados: {completed.length}/2
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="flex flex-col">
          <SectionTitle
            icon={<Plug size={18} />}
            title="Monte o conector RJ-45"
            hint="Escolha o padrão, encaixe os oito fios e feche o conector para testar."
          />

          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Padrão de pinagem do cabo"
              className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-100 p-1"
            >
              {STANDARD_KEYS.map((key) => {
                const active = standard === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => changeStandard(key)}
                    aria-pressed={active}
                    disabled={testing}
                    className={`rounded-lg px-4 py-2 text-sm font-extrabold transition disabled:opacity-60 ${
                      active ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    T568{key}
                    {completed.includes(key) ? (
                      <Check size={13} className="ml-1 inline text-emerald-600" aria-hidden="true" />
                    ) : null}
                  </button>
                )
              })}
            </div>
            <span className="chip w-fit bg-slate-100 text-[11px] text-slate-600">
              Mesmo padrão nas duas pontas = cabo direto
            </span>
          </div>

          <Rj45Connector
            slots={current}
            selected={selected}
            pinOk={result ? pinOk : null}
            testingIndex={test ? test.index : null}
            disabled={testing}
            standard={standard}
            onSlotClick={handleSlotClick}
            onDropWire={(wire, index) => placeWire(index, wire)}
            onMoveSlot={moveSlot}
          />

          <div className="mt-4 grid grid-cols-3 gap-2">
            <StatBox label="Preenchidas" value={`${filled}/8`} />
            <StatBox
              label="Pinos corretos"
              value={result ? `${result.correctCount}/8` : '—'}
              tone={result ? (result.ok ? 'good' : 'warn') : 'default'}
            />
            <StatBox label="Testes" value={attempts[standard]} />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <PrimaryButton onClick={handleTest} disabled={testing}>
              <Zap size={16} aria-hidden="true" /> {testing ? 'Testando…' : 'Fechar conector e testar'}
            </PrimaryButton>
            <GhostButton onClick={showAnswer} disabled={testing}>
              <Eye size={16} aria-hidden="true" /> Mostrar gabarito
            </GhostButton>
            <GhostButton onClick={clearConnector} disabled={testing}>
              <Trash2 size={16} aria-hidden="true" /> Limpar
            </GhostButton>
            <RestartButton onClick={restart} />
          </div>

          <div className="mt-3">
            {message ? (
              <Feedback status={message.status} title={message.title}>
                {message.text}
              </Feedback>
            ) : (
              <Hint>
                Antes de encaixar, separe os pares e deixe os fios retos. A trava do conector fica para baixo e a
                leitura dos pinos é da esquerda (1) para a direita (8).
              </Hint>
            )}
          </div>

          <div className="mt-auto pt-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Zap size={14} className="text-brand-600" aria-hidden="true" /> Como o testador decide
              </p>
              <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-slate-600">
                <li>Os oito LEDs acendem um por vez, do pino 1 ao 8, como em um testador real.</li>
                <li>
                  <strong className="text-emerald-700">LED verde:</strong> o fio daquela posição está igual à
                  sequência do padrão escolhido.
                </li>
                <li>
                  <strong className="text-rose-700">LED vermelho:</strong> o fio está trocado. O conector continua
                  aberto para você corrigir e testar de novo.
                </li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionTitle icon={<Sparkles size={18} />} title="Paleta de fios" hint="Oito fios, quatro pares trançados." />
            <div className="mb-2 flex items-center gap-2 rounded-lg bg-brand-50 px-2.5 py-1.5 text-[11px] font-bold text-brand-800">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] text-white">
                {selected ? WIRES[selected].sigla : '?'}
              </span>
              {selected ? (
                <span>
                  Fio selecionado: <strong>{WIRES[selected].nome}</strong> — clique numa posição
                </span>
              ) : (
                <span>Nenhum fio selecionado. Clique em um fio para começar.</span>
              )}
            </div>
            <WirePalette used={current} selected={selected} disabled={testing} onPick={handlePickWire} />
            <div className="mt-4">
              <Progress value={completed.length} max={2} label="Padrões aprovados" />
            </div>
          </Card>

          <Card>
            <SectionTitle icon={<Zap size={18} />} title="Testador de cabo" hint="Os LEDs acendem na sequência dos pinos." />
            <Tester leds={leds} testingIndex={test ? test.index : null} result={result} testing={testing} />
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={<ListChecks size={18} />}
            title="Pares trançados"
            hint="Cada par junta um fio colorido ao seu par branco — e eles não se separam."
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[1, 2, 3, 4].map((par) => {
              const wires = Object.values(WIRES).filter((wire) => wire.par === par)
              return (
                <div key={par} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Par {par}</p>
                  <div className="mt-1 flex gap-1">
                    {wires.map((wire) => (
                      <WireSwatch key={wire.id} id={wire.id} />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-bold leading-tight text-slate-700">
                    {wires.map((wire) => wire.nome).join(' + ')}
                  </p>
                </div>
              )
            })}
          </div>
          <div className="mt-3">
            <Hint>
              No conector, cada par ocupa duas posições: 1–2, 3–6, 4–5 e 7–8. Os pares azul e marrom ficam sempre nas
              posições 4–5 e 7–8; os pares verde e laranja trocam de lugar entre os padrões A e B.
            </Hint>
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Cable size={18} />} title="T568A × T568B" hint="A diferença está nos dois primeiros pares." />
          {unlocked ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <caption className="sr-only">Comparativo de pinagem entre os padrões T568A e T568B</caption>
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wide text-slate-500">
                      <th scope="col" className="py-1 pr-2 font-black">
                        Posições
                      </th>
                      <th scope="col" className="py-1 pr-2 font-black">
                        T568A
                      </th>
                      <th scope="col" className="py-1 font-black">
                        T568B
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAIR_POSITIONS.map((_, index) => {
                      const a = pairInfo('A')[index]
                      const b = pairInfo('B')[index]
                      const different = a.a !== b.a
                      return (
                        <tr key={a.posicoes} className="border-t border-slate-100">
                          <td className="py-1.5 pr-2 font-black text-slate-700">{a.posicoes}</td>
                          <td className="py-1.5 pr-2">
                            <span className="flex items-center gap-1">
                              <WireSwatch id={a.a} />
                              <WireSwatch id={a.b} />
                              <span className="text-[10px] font-semibold text-slate-500">
                                {PAIR_NAMES[WIRES[a.a].par]}
                              </span>
                            </span>
                          </td>
                          <td className="py-1.5">
                            <span className="flex items-center gap-1">
                              <WireSwatch id={b.a} />
                              <WireSwatch id={b.b} />
                              <span className="text-[10px] font-semibold text-slate-500">
                                {PAIR_NAMES[WIRES[b.a].par]}
                              </span>
                              {different ? (
                                <span className="chip bg-amber-100 px-1.5 py-0 text-[9px] text-amber-800">muda</span>
                              ) : null}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                No <strong>T568A</strong>, o par verde ocupa as posições 1–2 e o laranja as 3–6. No <strong>T568B</strong>{' '}
                acontece o contrário. Os pares azul (4–5) e marrom (7–8) não mudam. Usar o mesmo padrão nas duas pontas
                monta um <strong>cabo direto</strong>, o mais comum hoje. A numa ponta e B na outra forma um{' '}
                <strong>crossover</strong>, usado em equipamentos antigos.
              </p>
            </>
          ) : (
            <div className="grid place-items-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
              <Trophy size={22} className="text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-xs font-bold text-slate-600">
                Aprove um cabo para desbloquear o comparativo completo entre T568A e T568B.
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Dica: use o botão “Mostrar gabarito” para estudar a sequência e depois teste.
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <Card>
          <SectionTitle
            icon={<Wrench size={18} />}
            title="Passo a passo da crimpagem"
            hint="Sempre com o cabo desligado e a ferramenta em bom estado."
          />
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {CRIMP_STEPS.map((step, index) => (
              <li key={step.titulo} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <span className="chip bg-brand-100 px-2 py-0.5 text-[10px] text-brand-700">Passo {index + 1}</span>
                <p className="mt-1.5 text-xs font-extrabold text-slate-800">{step.titulo}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{step.texto}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </Layout>
  )
}
