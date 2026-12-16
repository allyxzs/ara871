// Gráfico SVG determinístico: curva de energia e BPM do set da demo.
import { resumoDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSvg(): string {
  const { set } = resumoDemo();
  const W = 880;
  const H = 430;
  const x0 = 70;
  const x1 = 840;
  const yTopo = 70;
  const yBase = 340;
  const passo = (x1 - x0) / set.length;
  const larguraBarra = Math.floor(passo * 0.55);
  const bpmMin = Math.min(...set.map((f) => f.bpm)) - 4;
  const bpmMax = Math.max(...set.map((f) => f.bpm)) + 4;
  const yEnergia = (e: number) => yBase - (e / 10) * (yBase - yTopo);
  const yBpm = (b: number) =>
    yBase - ((b - bpmMin) / (bpmMax - bpmMin)) * (yBase - yTopo);
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#141210"/>`,
    `<text x="70" y="40" font-family="monospace" font-size="20" fill="#ffb454">ARA 871 · curva do set (energia × BPM)</text>`,
  ];
  for (let e = 0; e <= 10; e += 2) {
    const y = yEnergia(e).toFixed(1);
    partes.push(
      `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#33302a" stroke-width="1"/>`,
      `<text x="42" y="${Number(y) + 4}" font-family="monospace" font-size="12" fill="#9a9184">${e}</text>`,
    );
  }
  const pontos: string[] = [];
  set.forEach((f, i) => {
    const cx = x0 + passo * i + passo / 2;
    const y = yEnergia(f.energia);
    partes.push(
      `<rect x="${(cx - larguraBarra / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${larguraBarra}" height="${(yBase - y).toFixed(1)}" fill="#ff7a1a" opacity="0.85"/>`,
      `<text x="${cx.toFixed(1)}" y="${yBase + 22}" font-family="monospace" font-size="12" fill="#e8e0d0" text-anchor="middle">${i + 1}</text>`,
      `<text x="${cx.toFixed(1)}" y="${yBase + 42}" font-family="monospace" font-size="11" fill="#9a9184" text-anchor="middle">${f.tom}</text>`,
      `<text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" font-family="monospace" font-size="12" fill="#ffd9a0" text-anchor="middle">${f.energia}</text>`,
    );
    pontos.push(`${cx.toFixed(1)},${yBpm(f.bpm).toFixed(1)}`);
  });
  partes.push(
    `<polyline points="${pontos.join(" ")}" fill="none" stroke="#2ec4b6" stroke-width="3"/>`,
  );
  set.forEach((f, i) => {
    const cx = x0 + passo * i + passo / 2;
    partes.push(
      `<circle cx="${cx.toFixed(1)}" cy="${yBpm(f.bpm).toFixed(1)}" r="5" fill="#141210" stroke="#2ec4b6" stroke-width="3"/>`,
      `<text x="${cx.toFixed(1)}" y="${(yBpm(f.bpm) - 12).toFixed(1)}" font-family="monospace" font-size="11" fill="#2ec4b6" text-anchor="middle">${f.bpm}</text>`,
    );
  });
  partes.push(
    `<text x="70" y="${H - 18}" font-family="monospace" font-size="12" fill="#9a9184">barras laranja = energia (1–10) · linha verde-água = BPM · rótulo = tom Camelot · ${esc(set.map((f) => f.titulo).join(" → "))}</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
