import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { PLAYLIST_DEMO, textoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";
import {
  compatibilidade,
  distanciaCamelot,
  energiaAlvo,
  leituraPista,
  montarSet,
  ordenarSet,
  parseTom,
  transicoes,
  validarFaixas,
  type Faixa,
} from "../src/nucleo.ts";

const faixa = (p: Partial<Faixa>): Faixa => ({
  titulo: "X",
  artista: "Y",
  bpm: 124,
  tom: "8A",
  energia: 7,
  duracaoSeg: 300,
  ...p,
});

test("parseTom aceita Camelot e rejeita o resto", () => {
  assert.deepEqual(parseTom("8a"), { numero: 8, modo: "A" });
  assert.deepEqual(parseTom("12B"), { numero: 12, modo: "B" });
  assert.throws(() => parseTom("13A"), /inválido/);
  assert.throws(() => parseTom("Am"), /inválido/);
});

test("distância de Camelot: mesmo tom, relativo e quinta são harmônicos", () => {
  assert.equal(distanciaCamelot("8A", "8A"), 0);
  assert.equal(distanciaCamelot("8A", "8B"), 1);
  assert.equal(distanciaCamelot("8A", "9A"), 1);
  assert.equal(distanciaCamelot("12A", "1A"), 1);
  assert.ok(distanciaCamelot("8A", "3B") >= 4);
});

test("compatibilidade premia harmonia e BPM próximo", () => {
  const a = faixa({});
  assert.equal(compatibilidade(a, faixa({ titulo: "Z" })), 100);
  assert.ok(compatibilidade(a, faixa({ tom: "9A", bpm: 125 })) > 75);
  assert.ok(compatibilidade(a, faixa({ tom: "2B", bpm: 140, energia: 2 })) < 30);
});

test("curva de energia aquece, tem pico e pousa", () => {
  assert.ok(energiaAlvo(0, 8) < energiaAlvo(5, 8));
  assert.ok(energiaAlvo(7, 8) < energiaAlvo(5, 8));
});

test("ordenarSet é determinístico e mantém todas as faixas", () => {
  const s1 = ordenarSet(PLAYLIST_DEMO).map((f) => f.titulo);
  const s2 = ordenarSet([...PLAYLIST_DEMO].reverse()).map((f) => f.titulo);
  assert.deepEqual(s1, s2);
  assert.equal(new Set(s1).size, PLAYLIST_DEMO.length);
  const set = ordenarSet(PLAYLIST_DEMO);
  assert.ok(set[0].energia <= 5, "abre aquecendo a pista");
});

test("transições trazem pitch e técnica", () => {
  const t = transicoes([faixa({ bpm: 120 }), faixa({ titulo: "B", bpm: 125 })]);
  assert.equal(t.length, 1);
  assert.equal(t[0].ajustePitchPct, -4);
  assert.equal(t[0].harmonica, true);
  assert.match(t[0].tecnica, /mix/);
});

test("leitura de pista resume duração, BPM e pico", () => {
  const l = leituraPista(ordenarSet(PLAYLIST_DEMO));
  assert.equal(l.totalFaixas, 8);
  assert.equal(l.bpmMin, 118);
  assert.equal(l.bpmMax, 128);
  assert.equal(l.pico.titulo, "Fervura");
  assert.ok(l.duracaoTotalSeg > 2000);
});

test("validarFaixas rejeita playlist quebrada com mensagem clara", () => {
  assert.throws(() => validarFaixas({ faixas: [] }), /ao menos 1/);
  assert.throws(
    () => validarFaixas([{ titulo: "A", bpm: 999, tom: "8A", energia: 5 }]),
    /bpm/,
  );
  assert.throws(
    () => validarFaixas([{ titulo: "A", bpm: 120, tom: "XX", energia: 5 }]),
    /Camelot/,
  );
  const ok = validarFaixas([{ titulo: "A", bpm: 120, tom: "8a", energia: 5 }]);
  assert.equal(ok[0].tom, "8A");
  assert.equal(ok[0].duracaoSeg, 240);
});

test("demo e gráfico são determinísticos", () => {
  assert.equal(textoDemo(), textoDemo());
  assert.match(textoDemo(), /Leitura de pista/);
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /<svg/);
  assert.match(graficoSvg(), /curva do set/);
});

test("montarSet fecha o resumo completo", () => {
  const r = montarSet(PLAYLIST_DEMO);
  assert.equal(r.transicoes.length, r.set.length - 1);
  assert.ok(r.leitura.transicoesHarmonicas >= 3);
});

test("CLI: --version e demo pelo lançador", () => {
  const versao = execFileSync("./bin/ara871", ["--version"], { encoding: "utf-8" });
  assert.match(versao, /ara871 1\.0\.0/);
  const demo = execFileSync("./bin/ara871", ["demo"], { encoding: "utf-8" });
  assert.equal(demo, textoDemo());
});
