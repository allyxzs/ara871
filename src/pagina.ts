// Página web do ARA 871: cabine de DJ com dois toca-discos e mixer.
// HTML/CSS/JS embutidos, sem CDN nem rede externa.
import { PLAYLIST_DEMO } from "./demo.ts";

export function paginaHtml(): string {
  const playlist = JSON.stringify({ faixas: PLAYLIST_DEMO }, null, 2);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 871 — DJ Assistente</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, 'Times New Roman', serif; background:#0d0c0a; color:#ece3d0; }
  header { text-align:center; padding:26px 16px 6px; }
  header .led { font-family:ui-monospace, Menlo, monospace; color:#ff7a1a; letter-spacing:.35em; font-size:12px; }
  h1 { margin:6px 0 2px; font-size:40px; font-weight:400; }
  h1 em { color:#ffb454; }
  header p { color:#9a9184; margin:0; font-style:italic; }
  .cabine { max-width:1060px; margin:22px auto; padding:26px; background:linear-gradient(180deg,#26221c,#171410);
    border:1px solid #3a342a; border-radius:18px; box-shadow:0 24px 60px rgba(0,0,0,.7), inset 0 1px 0 #4a4234;
    display:grid; grid-template-columns:1fr 240px 1fr; gap:22px; align-items:center; }
  .deck { text-align:center; }
  .deck .rotulo { font-family:ui-monospace, monospace; font-size:12px; letter-spacing:.25em; color:#9a9184; margin-bottom:10px; }
  .vinil { width:250px; height:250px; margin:0 auto; border-radius:50%; position:relative;
    background:repeating-radial-gradient(circle,#191919 0 3px,#232323 3px 5px);
    border:6px solid #0a0a0a; box-shadow:0 10px 30px rgba(0,0,0,.8); animation:gira 3.6s linear infinite; }
  .vinil::after { content:""; position:absolute; inset:38%; border-radius:50%; background:#ff7a1a;
    border:3px solid #141210; }
  .vinil::before { content:""; position:absolute; left:50%; top:6%; width:8px; height:8px; border-radius:50%;
    background:#ffd9a0; z-index:2; }
  .deck.b .vinil { animation-direction:reverse; }
  .deck.b .vinil::after { background:#2ec4b6; }
  @keyframes gira { to { transform:rotate(360deg); } }
  .braco { width:120px; height:6px; background:#c9c2b2; border-radius:3px; margin:-225px 0 195px auto;
    transform:rotate(24deg); transform-origin:right center; position:relative; z-index:3; }
  .faixa-atual { font-family:ui-monospace, monospace; font-size:13px; color:#ffd9a0; min-height:18px; }
  .mixer { background:#100e0c; border:1px solid #3a342a; border-radius:12px; padding:16px 14px; text-align:center; }
  .mixer .rotulo { font-family:ui-monospace, monospace; font-size:11px; letter-spacing:.3em; color:#9a9184; }
  .faders { display:flex; justify-content:space-around; margin:14px 0 6px; }
  .fader { display:flex; flex-direction:column; align-items:center; gap:6px; font-family:ui-monospace, monospace; font-size:10px; color:#9a9184; }
  .trilho { width:8px; height:110px; background:#26221c; border-radius:4px; position:relative; }
  .botao { position:absolute; left:-9px; width:26px; height:14px; background:#c9c2b2; border-radius:3px; border:1px solid #555; }
  .vu { display:flex; gap:3px; justify-content:center; margin:10px 0; }
  .vu i { width:14px; height:8px; background:#2a2620; border-radius:2px; }
  .vu i.on { background:#7ac74f; } .vu i.quente { background:#ffb454; } .vu i.pico { background:#ff4d2e; }
  input[type=range] { width:100%; accent-color:#ff7a1a; }
  main { max-width:1060px; margin:0 auto 40px; padding:0 16px; display:grid; grid-template-columns:1fr 1fr; gap:22px; }
  section { background:#171410; border:1px solid #3a342a; border-radius:14px; padding:20px; }
  h2 { margin:0 0 10px; font-weight:400; font-size:22px; color:#ffb454; }
  textarea { width:100%; height:300px; background:#0d0c0a; color:#ece3d0; border:1px solid #3a342a; border-radius:8px;
    font-family:ui-monospace, monospace; font-size:12.5px; padding:12px; }
  button { margin-top:12px; background:#ff7a1a; color:#141210; border:0; border-radius:8px; padding:11px 22px;
    font-family:inherit; font-size:16px; cursor:pointer; }
  button:hover { background:#ffb454; }
  ol { margin:0; padding-left:22px; line-height:1.55; }
  .transicao { color:#9a9184; font-size:14px; font-style:italic; list-style:none; margin-left:-14px; }
  .leitura { margin-top:14px; border-top:1px dashed #3a342a; padding-top:12px; line-height:1.6; }
  .erro { color:#ff8a70; }
  footer { text-align:center; color:#6f675a; padding:0 16px 30px; font-style:italic; }
  @media (max-width:820px){ .cabine{grid-template-columns:1fr} main{grid-template-columns:1fr} .braco{display:none} }
</style>
</head>
<body>
<header>
  <div class="led">● REC &nbsp; 127.0.0.1:8710 &nbsp; LOCAL E PRIVADO</div>
  <h1>ARA 871 — <em>DJ Assistente</em></h1>
  <p>Sets, transições harmônicas e leitura de pista — a cabine é sua, a nuvem não entra.</p>
</header>

<div class="cabine" aria-label="Cabine de DJ com dois toca-discos e mixer">
  <div class="deck a">
    <div class="rotulo">DECK A</div>
    <div class="vinil"></div><div class="braco"></div>
    <div class="faixa-atual" id="deckA">—</div>
  </div>
  <div class="mixer">
    <div class="rotulo">MIXER</div>
    <div class="vu" id="vu"></div>
    <div class="faders">
      <div class="fader"><div class="trilho"><div class="botao" style="top:22px"></div></div>GAIN</div>
      <div class="fader"><div class="trilho"><div class="botao" style="top:44px"></div></div>GRAVES</div>
      <div class="fader"><div class="trilho"><div class="botao" style="top:58px"></div></div>AGUDOS</div>
    </div>
    <div class="rotulo">CROSSFADER</div>
    <input type="range" id="cross" min="0" max="100" value="50" aria-label="Crossfader entre os decks">
  </div>
  <div class="deck b">
    <div class="rotulo">DECK B</div>
    <div class="vinil"></div><div class="braco"></div>
    <div class="faixa-atual" id="deckB">—</div>
  </div>
</div>

<main>
  <section>
    <h2>Sua playlist (JSON)</h2>
    <p>Edite as faixas — título, artista, BPM, tom Camelot (1A–12B), energia 1–10 — e monte o set.</p>
    <textarea id="entrada" spellcheck="false">${playlist}</textarea>
    <button id="montar">Montar o set ▸</button>
    <p class="erro" id="erro"></p>
  </section>
  <section>
    <h2>Set sugerido</h2>
    <div id="saida"><p style="color:#9a9184;font-style:italic">Aperte “Montar o set” e a ordem aparece aqui, com a técnica de cada transição.</p></div>
  </section>
</main>
<footer>ARA 871 roda só nesta máquina. Nenhuma faixa, BPM ou tom sai daqui.</footer>

<script>
const vu = document.getElementById('vu');
for (let i = 0; i < 10; i++) vu.appendChild(document.createElement('i'));
function pintarVu(nivel) {
  [...vu.children].forEach((el, i) => {
    el.className = i < nivel ? (i > 7 ? 'pico' : i > 5 ? 'quente' : 'on') : '';
  });
}
pintarVu(6);
document.getElementById('cross').addEventListener('input', (e) => {
  pintarVu(3 + Math.round(Math.abs(e.target.value - 50) / 8));
});
async function montar() {
  const erro = document.getElementById('erro');
  erro.textContent = '';
  let dados;
  try { dados = JSON.parse(document.getElementById('entrada').value); }
  catch (e) { erro.textContent = 'JSON inválido: ' + e.message; return; }
  const resp = await fetch('/api/set', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(dados) });
  const corpo = await resp.json();
  if (!resp.ok) { erro.textContent = corpo.erro || 'erro ao montar o set'; return; }
  const { set, transicoes, leitura } = corpo;
  document.getElementById('deckA').textContent = set[0] ? set[0].titulo + ' · ' + set[0].bpm + ' BPM' : '—';
  document.getElementById('deckB').textContent = set[1] ? set[1].titulo + ' · ' + set[1].bpm + ' BPM' : '—';
  pintarVu(Math.round(leitura.energiaMedia));
  let html = '<ol>';
  set.forEach((f, i) => {
    html += '<li><strong>' + f.titulo + '</strong> — ' + f.artista + ' · ' + f.bpm + ' BPM · ' + f.tom + ' · energia ' + f.energia + '</li>';
    const t = transicoes[i];
    if (t) html += '<li class="transicao">↳ ' + t.pontuacao + '/100' + (t.harmonica ? ' harmônica' : '') + ', pitch ' + (t.ajustePitchPct > 0 ? '+' : '') + t.ajustePitchPct + '%: ' + t.tecnica + '</li>';
  });
  html += '</ol><div class="leitura"><strong>Leitura de pista:</strong> ' + leitura.curva + '.<br>' +
    'BPM ' + leitura.bpmMin + '–' + leitura.bpmMax + ' (média ' + leitura.bpmMedio + ') · energia média ' +
    leitura.energiaMedia + '/10 · pico em “' + leitura.pico.titulo + '” · transições harmônicas ' +
    leitura.transicoesHarmonicas + '/' + transicoes.length + '.</div>';
  document.getElementById('saida').innerHTML = html;
}
document.getElementById('montar').addEventListener('click', montar);
montar();
</script>
</body>
</html>
`;
}
