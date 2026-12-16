// ARA 871 — DJ Assistente: núcleo de leitura de pista.
// Roda de Camelot, compatibilidade harmônica, ordem de set por curva de
// energia e sugestões de transição. Só biblioteca padrão, zero rede.

export interface Faixa {
  titulo: string;
  artista: string;
  bpm: number;
  tom: string; // código Camelot, ex.: "8A" (menor) ou "8B" (maior)
  energia: number; // 1..10
  duracaoSeg: number;
}

export interface Transicao {
  de: string;
  para: string;
  pontuacao: number;
  ajustePitchPct: number;
  tecnica: string;
  harmonica: boolean;
}

export interface LeituraPista {
  totalFaixas: number;
  duracaoTotalSeg: number;
  bpmMin: number;
  bpmMax: number;
  bpmMedio: number;
  energiaMedia: number;
  pico: { indice: number; titulo: string; energia: number };
  vales: number[];
  curva: string;
  transicoesHarmonicas: number;
}

const RE_TOM = /^(1[0-2]|[1-9])([AB])$/;

export function parseTom(tom: string): { numero: number; modo: "A" | "B" } {
  const m = RE_TOM.exec(String(tom).trim().toUpperCase());
  if (!m) throw new Error(`tom Camelot inválido: "${tom}" (use 1A–12B)`);
  return { numero: Number(m[1]), modo: m[2] as "A" | "B" };
}

/** Distância na roda de Camelot: 0 = mesmo tom; 1 = vizinho harmônico. */
export function distanciaCamelot(a: string, b: string): number {
  const ta = parseTom(a);
  const tb = parseTom(b);
  const volta = Math.min(
    Math.abs(ta.numero - tb.numero),
    12 - Math.abs(ta.numero - tb.numero),
  );
  if (volta === 0 && ta.modo === tb.modo) return 0;
  if (volta === 0) return 1; // relativo maior/menor
  if (volta === 1 && ta.modo === tb.modo) return 1; // quinta acima/abaixo
  return volta + (ta.modo === tb.modo ? 0 : 1);
}

export function validarFaixas(dados: unknown): Faixa[] {
  const lista = Array.isArray(dados)
    ? dados
    : (dados as { faixas?: unknown })?.faixas;
  if (!Array.isArray(lista) || lista.length === 0) {
    throw new Error('esperado JSON com "faixas": [ ... ] (ao menos 1 faixa)');
  }
  return lista.map((item, i) => {
    const f = item as Partial<Faixa>;
    const onde = `faixa ${i + 1}`;
    if (!f || typeof f.titulo !== "string" || !f.titulo.trim()) {
      throw new Error(`${onde}: "titulo" é obrigatório`);
    }
    if (typeof f.bpm !== "number" || !(f.bpm >= 40 && f.bpm <= 240)) {
      throw new Error(`${onde} ("${f.titulo}"): "bpm" deve estar entre 40 e 240`);
    }
    parseTom(String(f.tom ?? ""));
    if (typeof f.energia !== "number" || f.energia < 1 || f.energia > 10) {
      throw new Error(`${onde} ("${f.titulo}"): "energia" deve estar entre 1 e 10`);
    }
    const duracaoSeg =
      typeof f.duracaoSeg === "number" && f.duracaoSeg > 0 ? f.duracaoSeg : 240;
    return {
      titulo: f.titulo.trim(),
      artista: typeof f.artista === "string" ? f.artista.trim() : "—",
      bpm: f.bpm,
      tom: String(f.tom).trim().toUpperCase(),
      energia: f.energia,
      duracaoSeg,
    };
  });
}

/** 0–100: harmonia (Camelot) + proximidade de BPM + salto de energia. */
export function compatibilidade(a: Faixa, b: Faixa): number {
  const bruto =
    100 -
    distanciaCamelot(a.tom, b.tom) * 18 -
    Math.abs(a.bpm - b.bpm) * 2.2 -
    Math.abs(a.energia - b.energia) * 3;
  return Math.max(0, Math.min(100, Math.round(bruto * 10) / 10));
}

/** Energia-alvo na posição i de n: aquece, pico a 70% do set, desce no fim. */
export function energiaAlvo(i: number, n: number): number {
  if (n <= 1) return 6;
  const t = i / (n - 1);
  const curva = t < 0.7 ? 4 + (t / 0.7) * 5.5 : 9.5 - ((t - 0.7) / 0.3) * 3;
  return Math.round(curva * 10) / 10;
}

/**
 * Ordena o set de forma gulosa e determinística: parte da faixa mais perto
 * da energia de abertura e, a cada passo, escolhe a candidata com melhor
 * compatibilidade com a atual descontado o desvio da curva de energia.
 */
export function ordenarSet(faixas: Faixa[]): Faixa[] {
  const restantes = [...faixas];
  const abertura = energiaAlvo(0, faixas.length);
  restantes.sort(
    (x, y) =>
      Math.abs(x.energia - abertura) - Math.abs(y.energia - abertura) ||
      x.titulo.localeCompare(y.titulo),
  );
  const set: Faixa[] = [restantes.shift() as Faixa];
  while (restantes.length > 0) {
    const atual = set[set.length - 1];
    const alvo = energiaAlvo(set.length, faixas.length);
    restantes.sort((x, y) => {
      const nota = (f: Faixa) =>
        compatibilidade(atual, f) - Math.abs(f.energia - alvo) * 12;
      return nota(y) - nota(x) || x.titulo.localeCompare(y.titulo);
    });
    set.push(restantes.shift() as Faixa);
  }
  return set;
}

export function transicoes(set: Faixa[]): Transicao[] {
  const saida: Transicao[] = [];
  for (let i = 0; i + 1 < set.length; i++) {
    const a = set[i];
    const b = set[i + 1];
    const pontuacao = compatibilidade(a, b);
    const ajuste = Math.round(((a.bpm - b.bpm) / b.bpm) * 1000) / 10;
    const harmonica = distanciaCamelot(a.tom, b.tom) <= 1;
    let tecnica: string;
    if (pontuacao >= 85) tecnica = "mix longo harmônico (32 compassos, EQ trocando graves)";
    else if (pontuacao >= 70) tecnica = "mix médio com filtro passa-alta na entrada";
    else if (Math.abs(a.bpm - b.bpm) >= 8) tecnica = "corte no drop / eco-out e entra no 1";
    else tecnica = "transição curta no refrão, sem sobrepor melodias";
    saida.push({
      de: a.titulo,
      para: b.titulo,
      pontuacao,
      ajustePitchPct: ajuste,
      tecnica,
      harmonica,
    });
  }
  return saida;
}

export function leituraPista(set: Faixa[]): LeituraPista {
  if (set.length === 0) throw new Error("set vazio");
  const bpms = set.map((f) => f.bpm);
  let pico = { indice: 0, titulo: set[0].titulo, energia: set[0].energia };
  set.forEach((f, i) => {
    if (f.energia > pico.energia) pico = { indice: i, titulo: f.titulo, energia: f.energia };
  });
  const vales: number[] = [];
  for (let i = 1; i + 1 < set.length; i++) {
    if (set[i].energia < set[i - 1].energia && set[i].energia < set[i + 1].energia) {
      vales.push(i);
    }
  }
  const primeira = set[0].energia;
  const ultima = set[set.length - 1].energia;
  const curva =
    pico.indice === 0
      ? "começa no teto — risco de esvaziar a pista cedo"
      : pico.indice === set.length - 1
        ? "subida contínua até o fechamento"
        : ultima < pico.energia - 2
          ? "aquece, pico e pouso suave (curva clássica de pista)"
          : "aquece e sustenta o pico até o fim";
  const trans = transicoes(set);
  return {
    totalFaixas: set.length,
    duracaoTotalSeg: set.reduce((s, f) => s + f.duracaoSeg, 0),
    bpmMin: Math.min(...bpms),
    bpmMax: Math.max(...bpms),
    bpmMedio: Math.round((bpms.reduce((s, b) => s + b, 0) / bpms.length) * 10) / 10,
    energiaMedia:
      Math.round((set.reduce((s, f) => s + f.energia, 0) / set.length) * 10) / 10,
    pico,
    vales,
    curva,
    transicoesHarmonicas: trans.filter((t) => t.harmonica).length,
  };
}

export interface ResumoSet {
  set: Faixa[];
  transicoes: Transicao[];
  leitura: LeituraPista;
}

export function montarSet(faixas: Faixa[]): ResumoSet {
  const set = ordenarSet(faixas);
  return { set, transicoes: transicoes(set), leitura: leituraPista(set) };
}

export function formatarDuracao(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = Math.round(seg % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
