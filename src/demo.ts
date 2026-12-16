// Demo determinística e offline do ARA 871: playlist fictícia fixa.
import {
  formatarDuracao,
  montarSet,
  type Faixa,
  type ResumoSet,
} from "./nucleo.ts";

export const PLAYLIST_DEMO: Faixa[] = [
  { titulo: "Neon na Avenida", artista: "Vetor Sul", bpm: 122, tom: "8A", energia: 6, duracaoSeg: 312 },
  { titulo: "Café das Seis", artista: "Lia Prado", bpm: 118, tom: "7A", energia: 4, duracaoSeg: 264 },
  { titulo: "Pista de Vidro", artista: "Órbita 9", bpm: 124, tom: "8B", energia: 7, duracaoSeg: 298 },
  { titulo: "Maré Alta", artista: "Duna Elétrica", bpm: 126, tom: "9A", energia: 8, duracaoSeg: 331 },
  { titulo: "Semáforo Verde", artista: "Vetor Sul", bpm: 123, tom: "8A", energia: 7, duracaoSeg: 287 },
  { titulo: "Último Metrô", artista: "Casa Amarela", bpm: 120, tom: "5A", energia: 5, duracaoSeg: 276 },
  { titulo: "Fervura", artista: "Órbita 9", bpm: 128, tom: "10A", energia: 9, duracaoSeg: 305 },
  { titulo: "Amanhecer no Terraço", artista: "Lia Prado", bpm: 119, tom: "6A", energia: 4, duracaoSeg: 342 },
];

export function resumoDemo(): ResumoSet {
  return montarSet(PLAYLIST_DEMO);
}

export function textoDemo(): string {
  const r = resumoDemo();
  const linhas: string[] = [
    "ARA 871 — DJ Assistente (demo determinística, 2026-12-16)",
    `Playlist de exemplo: ${PLAYLIST_DEMO.length} faixas fictícias`,
    "",
    "Set sugerido (curva de energia: aquece → pico → pouso):",
  ];
  r.set.forEach((f, i) => {
    linhas.push(
      `  ${String(i + 1).padStart(2)}. ${f.titulo} — ${f.artista} · ${f.bpm} BPM · ${f.tom} · energia ${f.energia} · ${formatarDuracao(f.duracaoSeg)}`,
    );
    const t = r.transicoes[i];
    if (t) {
      linhas.push(
        `      ↳ transição ${t.pontuacao}/100${t.harmonica ? " (harmônica)" : ""}, pitch ${t.ajustePitchPct > 0 ? "+" : ""}${t.ajustePitchPct}%: ${t.tecnica}`,
      );
    }
  });
  const l = r.leitura;
  linhas.push(
    "",
    "Leitura de pista:",
    `  duração total ${formatarDuracao(l.duracaoTotalSeg)} · BPM ${l.bpmMin}–${l.bpmMax} (média ${l.bpmMedio})`,
    `  energia média ${l.energiaMedia}/10 · pico em "${l.pico.titulo}" (faixa ${l.pico.indice + 1})`,
    `  transições harmônicas: ${l.transicoesHarmonicas}/${r.transicoes.length}`,
    `  curva: ${l.curva}`,
  );
  return linhas.join("\n") + "\n";
}
