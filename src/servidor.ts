// Servidor local do ARA 871 — só 127.0.0.1, só biblioteca padrão.
import { createServer, type Server } from "node:http";
import { resumoDemo } from "./demo.ts";
import { montarSet, validarFaixas } from "./nucleo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA = 8710;

function json(res: import("node:http").ServerResponse, status: number, corpo: unknown): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(texto);
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(paginaHtml());
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/health") {
      json(res, 200, { ok: true, agente: "ara871", porta: PORTA });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/demo") {
      json(res, 200, resumoDemo());
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/set") {
      const pedacos: Buffer[] = [];
      let tamanho = 0;
      req.on("data", (p: Buffer) => {
        tamanho += p.length;
        if (tamanho > 262144) req.destroy();
        else pedacos.push(p);
      });
      req.on("end", () => {
        try {
          const dados = JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
          json(res, 200, montarSet(validarFaixas(dados)));
        } catch (e) {
          json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
      return;
    }
    json(res, 404, { erro: "rota não encontrada" });
  });
}

export function servir(porta: number = PORTA): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 871 — DJ Assistente em http://127.0.0.1:${porta} (só nesta máquina)`);
  });
  return servidor;
}
