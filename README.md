<p align="center">
  <img src="assets/logo.svg" width="220" alt="Dois toca-discos com rótulos laranja e verde-água">
</p>

<h1 align="center">ARA 871 — DJ Assistente</h1>

<p align="center"><em>A pista esquenta na ordem certa.</em></p>

<p align="center">
  <img src="assets/demo.gif" width="820" alt="Cabine de DJ animada: dois vinis girando, VU pulsando e crossfader deslizando entre os decks">
</p>

<p align="center">
  <img src="assets/print.png" width="820" alt="Cabine do ARA 871: deck A e deck B com vinis, mixer central com faders e a curva de energia do set">
</p>

O **DJ Assistente** é o agente da família ARA para quem monta sets: ele lê a
sua playlist (BPM, tom em código Camelot e energia de cada faixa), ordena o
set seguindo uma curva de pista — aquece, chega ao pico e pousa —, pontua
cada transição pela harmonia e pela proximidade de BPM, sugere a técnica de
mixagem e o ajuste de pitch, e devolve uma **leitura de pista** com duração,
faixa de BPM, pico e quantas transições são harmônicas. Tudo roda **local e
privado**, só em `127.0.0.1:8710`, sem nuvem, sem conta e sem telemetria:
sua playlist não sai da sua máquina.

## O que ele faz

- **Ordem de set por curva de energia** — abertura suave, pico por volta de
  70% do set e pouso no fechamento, escolhendo a cada passo a faixa mais
  compatível com a atual sem fugir da curva.
- **Compatibilidade harmônica (roda de Camelot)** — mesmo tom, relativo
  maior/menor e vizinhos de quinta contam como transição harmônica.
- **Transições sugeridas** — pontuação 0–100, ajuste de pitch em % para
  casar os BPMs e técnica indicada (mix longo harmônico, filtro passa-alta,
  corte no drop…).
- **Leitura de pista** — duração total, BPM mínimo/máximo/médio, energia
  média, faixa do pico, vales de energia e o desenho da curva.
- **Cabine web** — dois toca-discos girando, mixer com VU e crossfader,
  editor de playlist em JSON e o set montado na hora.
- **CLI e API JSON** para usar no terminal ou integrar com suas ferramentas.

## Demo conferida

Saída real de `./bin/ara871 demo` (playlist fictícia fixa, determinística):

```text
ARA 871 — DJ Assistente (demo determinística, 2026-12-16)
Playlist de exemplo: 8 faixas fictícias

Set sugerido (curva de energia: aquece → pico → pouso):
   1. Amanhecer no Terraço — Lia Prado · 119 BPM · 6A · energia 4 · 5:42
      ↳ transição 76.8/100 (harmônica), pitch -0.8%: mix médio com filtro passa-alta na entrada
   2. Último Metrô — Casa Amarela · 120 BPM · 5A · energia 5 · 4:36
      ↳ transição 38.6/100, pitch -1.6%: transição curta no refrão, sem sobrepor melodias
   3. Neon na Avenida — Vetor Sul · 122 BPM · 8A · energia 6 · 5:12
      ↳ transição 94.8/100 (harmônica), pitch -0.8%: mix longo harmônico (32 compassos, EQ trocando graves)
   4. Semáforo Verde — Vetor Sul · 123 BPM · 8A · energia 7 · 4:47
      ↳ transição 72.4/100 (harmônica), pitch -2.4%: mix médio com filtro passa-alta na entrada
   5. Maré Alta — Duna Elétrica · 126 BPM · 9A · energia 8 · 5:31
      ↳ transição 74.6/100 (harmônica), pitch -1.6%: mix médio com filtro passa-alta na entrada
   6. Fervura — Órbita 9 · 128 BPM · 10A · energia 9 · 5:05
      ↳ transição 31.2/100, pitch +3.2%: transição curta no refrão, sem sobrepor melodias
   7. Pista de Vidro — Órbita 9 · 124 BPM · 8B · energia 7 · 4:58
      ↳ transição 41.8/100, pitch +5.1%: transição curta no refrão, sem sobrepor melodias
   8. Café das Seis — Lia Prado · 118 BPM · 7A · energia 4 · 4:24

Leitura de pista:
  duração total 40:15 · BPM 118–128 (média 122.5)
  energia média 6.3/10 · pico em "Fervura" (faixa 6)
  transições harmônicas: 4/7
  curva: aquece, pico e pouso suave (curva clássica de pista)
```

<p align="center">
  <img src="assets/grafico.svg" width="820" alt="Gráfico da curva do set: barras de energia e linha de BPM por faixa">
</p>

## Como rodar

Requer Node.js 22+ (o TypeScript roda direto, sem build e sem dependências).

```sh
./bin/ara871 demo                          # set de exemplo
./bin/ara871 set exemplo/playlist.json     # sua playlist
./bin/ara871 grafico assets/grafico.svg    # regenera o gráfico
./bin/ara871 serve                         # cabine em http://127.0.0.1:8710
make test                                  # testes
make check                                 # testes + gráfico byte a byte
```

A playlist é um JSON simples — tom em código Camelot (`1A`–`12B`), energia
de 1 a 10:

```json
{"faixas": [
  {"titulo": "Neon na Avenida", "artista": "Vetor Sul", "bpm": 122,
   "tom": "8A", "energia": 6, "duracaoSeg": 312}
]}
```

## API local

| Rota | O que devolve |
|---|---|
| `GET /` | cabine web (dois decks + mixer) |
| `GET /api/health` | `{"ok":true,"agente":"ara871","porta":8710}` |
| `GET /api/demo` | set, transições e leitura da playlist de exemplo |
| `POST /api/set` | recebe `{"faixas":[...]}` e devolve set ordenado, transições e leitura de pista |

## Testes

12 testes com o runner nativo do Node (`node --test tests/*.test.ts`)
cobrindo a roda de Camelot, compatibilidade, curva de energia, ordenação
determinística, transições, leitura de pista, validação, demo/gráfico
determinísticos, CLI e o servidor (health, demo, POST e página).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1`, não há
chamadas de rede, CDN, fontes externas nem telemetria. Só biblioteca padrão
do Node — zero dependências para instalar ou auditar.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
