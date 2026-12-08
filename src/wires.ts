export type WireId =
  | 'verde-branco'
  | 'verde'
  | 'laranja-branco'
  | 'azul'
  | 'azul-branco'
  | 'laranja'
  | 'marrom-branco'
  | 'marrom'

export type Standard = 'A' | 'B'

export type Wire = {
  id: WireId
  nome: string
  sigla: string
  cor: string
  listrado: boolean
  par: number
}

export const WIRES: Record<WireId, Wire> = {
  'verde-branco': {
    id: 'verde-branco',
    nome: 'Verde-branco',
    sigla: 'VB',
    cor: '#16a34a',
    listrado: true,
    par: 1,
  },
  verde: { id: 'verde', nome: 'Verde', sigla: 'V', cor: '#16a34a', listrado: false, par: 1 },
  'laranja-branco': {
    id: 'laranja-branco',
    nome: 'Laranja-branco',
    sigla: 'LB',
    cor: '#ea580c',
    listrado: true,
    par: 2,
  },
  laranja: { id: 'laranja', nome: 'Laranja', sigla: 'L', cor: '#ea580c', listrado: false, par: 2 },
  'azul-branco': {
    id: 'azul-branco',
    nome: 'Azul-branco',
    sigla: 'AB',
    cor: '#2563eb',
    listrado: true,
    par: 3,
  },
  azul: { id: 'azul', nome: 'Azul', sigla: 'A', cor: '#2563eb', listrado: false, par: 3 },
  'marrom-branco': {
    id: 'marrom-branco',
    nome: 'Marrom-branco',
    sigla: 'MB',
    cor: '#92400e',
    listrado: true,
    par: 4,
  },
  marrom: { id: 'marrom', nome: 'Marrom', sigla: 'M', cor: '#92400e', listrado: false, par: 4 },
}

/** Ordem embaralhada da paleta: não entrega a sequência de nenhum padrão. */
export const PALETTE: WireId[] = [
  'verde',
  'laranja-branco',
  'azul',
  'verde-branco',
  'marrom',
  'azul-branco',
  'laranja',
  'marrom-branco',
]

export const STANDARDS: Record<Standard, { nome: string; descricao: string; ordem: WireId[] }> = {
  A: {
    nome: 'T568A',
    descricao: 'Padrão A',
    ordem: ['verde-branco', 'verde', 'laranja-branco', 'azul', 'azul-branco', 'laranja', 'marrom-branco', 'marrom'],
  },
  B: {
    nome: 'T568B',
    descricao: 'Padrão B',
    ordem: ['laranja-branco', 'laranja', 'verde-branco', 'azul', 'azul-branco', 'verde', 'marrom-branco', 'marrom'],
  },
}

/** Pares trançados ocupam, sempre, as posições 1–2, 3–6, 4–5 e 7–8. */
export const PAIR_POSITIONS: Array<[number, number]> = [
  [0, 1],
  [2, 5],
  [3, 4],
  [6, 7],
]

export type PairInfo = {
  numero: number
  a: WireId
  b: WireId
  posicoes: string
}

export const PAIR_NAMES: Record<number, string> = {
  1: 'verde',
  2: 'laranja',
  3: 'azul',
  4: 'marrom',
}

export function pairInfo(standard: Standard): PairInfo[] {
  return PAIR_POSITIONS.map(([a, b], index) => ({
    numero: index + 1,
    a: STANDARDS[standard].ordem[a],
    b: STANDARDS[standard].ordem[b],
    posicoes: `${a + 1}–${b + 1}`,
  }))
}

/** Fundo de um fio: cor sólida ou listras diagonais para os fios "branco". */
export function wireBackground(wire: Wire): string {
  if (!wire.listrado) return `linear-gradient(${wire.cor}, ${wire.cor})`
  return `repeating-linear-gradient(135deg, ${wire.cor} 0px, ${wire.cor} 6px, #f8fafc 6px, #f8fafc 11px)`
}

export function listPins(pins: number[]): string {
  if (pins.length === 1) return `posição ${pins[0]}`
  return `posições ${pins.slice(0, -1).join(', ')} e ${pins[pins.length - 1]}`
}
