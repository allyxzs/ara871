#!/usr/bin/env node
// ARA 871 — DJ Assistente (CLI). TypeScript no Node 22+, zero dependências.
import { readFileSync, writeFileSync } from "node:fs";
import { textoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { formatarDuracao, montarSet, validarFaixas } from "./nucleo.ts";
import { PORTA, servir } from "./servidor.ts";

const VERSAO = "ara871 1.0.0";

function ajuda(): string {
  return [
    "ARA 871 — DJ Assistente (local e privado, 127.0.0.1:8710)",
    "",
    "Uso:",
    "  ara871 demo                 set de exemplo determinístico",
    "  ara871 set <playlist.json>  ordena o set e sugere as transições",
    "  ara871 grafico [arquivo]    SVG da curva de energia × BPM (demo)",
    "  ara871 serve [--porta N]    cabine web em 127.0.0.1 (padrão 8710)",
    "  ara871 --version",
    "",
    'Playlist JSON: {"faixas":[{"titulo":"...","artista":"...","bpm":124,',
    '  "tom":"8A","energia":7,"duracaoSeg":300}]}  (tom em código Camelot)',
  ].join("\n");
}

function comandoSet(arquivo: string): void {
  const dados = JSON.parse(readFileSync(arquivo, "utf-8"));
  const r = montarSet(validarFaixas(dados));
  console.log(`Set sugerido a partir de ${arquivo}:`);
  r.set.forEach((f, i) => {
    console.log(
      `  ${String(i + 1).padStart(2)}. ${f.titulo} — ${f.artista} · ${f.bpm} BPM · ${f.tom} · energia ${f.energia} · ${formatarDuracao(f.duracaoSeg)}`,
    );
    const t = r.transicoes[i];
    if (t) {
      console.log(
        `      ↳ ${t.pontuacao}/100${t.harmonica ? " harmônica" : ""}, pitch ${t.ajustePitchPct > 0 ? "+" : ""}${t.ajustePitchPct}%: ${t.tecnica}`,
      );
    }
  });
  const l = r.leitura;
  console.log(
    `\nLeitura de pista: ${l.curva}. Duração ${formatarDuracao(l.duracaoTotalSeg)}, ` +
      `BPM ${l.bpmMin}–${l.bpmMax}, energia média ${l.energiaMedia}/10, ` +
      `pico em "${l.pico.titulo}", ${l.transicoesHarmonicas}/${r.transicoes.length} transições harmônicas.`,
  );
}

function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  try {
    switch (comando) {
      case undefined:
      case "ajuda":
      case "--help":
      case "-h":
        console.log(ajuda());
        return 0;
      case "--version":
      case "versao":
        console.log(VERSAO);
        return 0;
      case "demo":
        process.stdout.write(textoDemo());
        return 0;
      case "set":
        if (!resto[0]) throw new Error("uso: ara871 set <playlist.json>");
        comandoSet(resto[0]);
        return 0;
      case "grafico": {
        const svg = graficoSvg();
        if (resto[0]) {
          writeFileSync(resto[0], svg);
          console.log(`gráfico escrito em ${resto[0]}`);
        } else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const idx = resto.indexOf("--porta");
        const porta = idx >= 0 ? Number(resto[idx + 1]) : PORTA;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new Error("porta inválida");
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${ajuda()}`);
        return 2;
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
