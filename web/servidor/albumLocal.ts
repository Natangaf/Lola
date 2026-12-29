// Album com senha no servidor local (npm run dev / preview).
// A senha e as fotos ficam no servidor: nada disso vai para o codigo do site.
// Contrato: POST /api/entrar {senha} -> {fotos}; GET /api/capa; GET /api/foto/:n (com cookie).
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, resolve } from "node:path";
import type { Plugin } from "vite";

export interface OpcoesAlbum {
  senha?: string;
  pasta?: string;
  capa?: number;
  agora?: () => number;
}

interface Tentativas {
  falhas: number;
  desde: number;
}

const TENTATIVAS_MAXIMAS = 5;
const JANELA_MS = 10 * 60 * 1000;
const CORPO_MAXIMO = 200;
const TIPOS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const hash = (dados: string | Buffer): Buffer => createHash("sha256").update(dados).digest();

/** Fotos da pasta em ordem de nome, sem arquivos repetidos. */
export function listarFotos(pasta: string): string[] {
  let nomes: string[];
  try {
    nomes = readdirSync(pasta);
  } catch (erro) {
    console.warn(`[album] nao consegui ler ${pasta}: ${(erro as Error).message}`);
    return [];
  }
  const unicas = new Map<string, string>();
  for (const nome of nomes.filter((n) => extname(n).toLowerCase() in TIPOS).sort()) {
    const caminho = join(pasta, nome);
    const marca = hash(readFileSync(caminho)).toString("hex");
    if (!unicas.has(marca)) unicas.set(marca, caminho);
  }
  return [...unicas.values()];
}

function responder(res: ServerResponse, status: number, corpo: object): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(corpo));
}

function enviarFoto(res: ServerResponse, caminho: string | undefined): void {
  if (!caminho) return responder(res, 404, { erro: "Foto não encontrada." });
  res.writeHead(200, { "Content-Type": TIPOS[extname(caminho).toLowerCase()], "Cache-Control": "private, max-age=3600" });
  res.end(readFileSync(caminho));
}

async function lerSenha(req: IncomingMessage): Promise<string> {
  let corpo = "";
  for await (const pedaco of req) {
    corpo += pedaco;
    if (corpo.length > CORPO_MAXIMO) return "";
  }
  try {
    const { senha } = JSON.parse(corpo) as { senha?: unknown };
    return typeof senha === "string" ? senha : "";
  } catch {
    return "";
  }
}

export function criarAlbum({ senha, pasta, capa = 0, agora = Date.now }: OpcoesAlbum) {
  const chave = randomBytes(24).toString("hex");
  const tentativas = new Map<string, Tentativas>();
  let cache: string[] | undefined;
  const fotos = (): string[] => (cache ??= pasta ? listarFotos(resolve(pasta)) : []);
  const temCookie = (req: IncomingMessage): boolean =>
    (req.headers.cookie ?? "").split(";").some((parte) => parte.trim() === `album=${chave}`);

  async function entrar(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (!senha) return responder(res, 503, { erro: "Falta SENHA_ALBUM no arquivo .env.local." });
    const origem = req.socket.remoteAddress ?? "?";
    const anterior = tentativas.get(origem);
    const atual = anterior && agora() - anterior.desde < JANELA_MS ? anterior : { falhas: 0, desde: agora() };
    if (atual.falhas >= TENTATIVAS_MAXIMAS) return responder(res, 429, { erro: "Muitas tentativas. Espere 10 minutos." });

    const informada = await lerSenha(req);
    if (!timingSafeEqual(hash(informada), hash(senha))) {
      tentativas.set(origem, { ...atual, falhas: atual.falhas + 1 });
      return responder(res, 401, { erro: "Não é esse o dia. Tente de novo." });
    }
    tentativas.delete(origem);
    res.setHeader("Set-Cookie", `album=${chave}; HttpOnly; SameSite=Strict; Path=/api`);
    responder(res, 200, { fotos: fotos().map((_, i) => `/api/foto/${i}`) });
  }

  return async function album(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const rota = new URL(req.url ?? "/", "http://local").pathname;
    try {
      if (req.method === "POST" && rota === "/entrar") return await entrar(req, res);
      if (req.method !== "GET") return responder(res, 405, { erro: "Método não permitido." });
      if (rota === "/capa") return enviarFoto(res, fotos()[capa] ?? fotos()[0]);
      const numero = /^\/foto\/(\d+)$/.exec(rota)?.[1];
      if (numero === undefined) return responder(res, 404, { erro: "Rota não encontrada." });
      if (!temCookie(req)) return responder(res, 401, { erro: "Digite a senha primeiro." });
      return enviarFoto(res, fotos()[Number(numero)]);
    } catch (erro) {
      console.error("[album]", erro);
      responder(res, 500, { erro: "Erro no álbum." });
    }
  };
}

export function albumLocal(opcoes: OpcoesAlbum): Plugin {
  const album = criarAlbum(opcoes);
  return {
    name: "album-local",
    configureServer(servidor) {
      servidor.middlewares.use("/api", (req, res) => void album(req, res));
    },
    configurePreviewServer(servidor) {
      servidor.middlewares.use("/api", (req, res) => void album(req, res));
    },
  };
}
