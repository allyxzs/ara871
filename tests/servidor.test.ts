import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { PLAYLIST_DEMO } from "../src/demo.ts";
import { criarServidor } from "../src/servidor.ts";

test("servidor local: health, demo, POST /api/set e página da cabine", async (t) => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  t.after(() => servidor.close());
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;

  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara871", porta: 8710 });

  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.set.length, PLAYLIST_DEMO.length);
  assert.equal(demo.transicoes.length, PLAYLIST_DEMO.length - 1);

  const resp = await fetch(`${base}/api/set`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ faixas: PLAYLIST_DEMO }),
  });
  assert.equal(resp.status, 200);
  const corpo = await resp.json();
  assert.equal(corpo.leitura.pico.titulo, "Fervura");

  const ruim = await fetch(`${base}/api/set`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ faixas: [{ titulo: "A", bpm: 120, tom: "ZZ", energia: 5 }] }),
  });
  assert.equal(ruim.status, 400);
  assert.match((await ruim.json()).erro, /Camelot/);

  const pagina = await (await fetch(`${base}/`)).text();
  assert.match(pagina, /DJ Assistente/);
  assert.match(pagina, /DECK A/);
  assert.match(pagina, /CROSSFADER/);
});
