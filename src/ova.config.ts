export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 11,
  slug: "ova-11-crimpagem-rj45",
  titulo: "Simulador de Crimpagem de Cabo de Rede (T568A e T568B)",
  tituloCurto: "Crimpagem RJ-45",
  subtitulo: "Ordene os oito fios, feche o conector e teste o cabo no testador.",
  disciplina: "Redes de Computadores",
  disciplinasVinculadas: ["Redes de Computadores", "Infraestrutura de Redes"],
  descricao:
    "Simulador em que o estudante ordena os oito fios coloridos dentro do conector RJ-45 nos padrões T568A e T568B e testa o cabo em um testador animado com LEDs sequenciais.",
  objetivos: [
    "Aplicar corretamente os padrões T568A e T568B.",
    "Compreender a função de cada par trançado.",
    "Detectar erros de montagem com um testador de cabos.",
    "Executar o procedimento de crimpagem com segurança.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-11-crimpagem-rj45",
}
