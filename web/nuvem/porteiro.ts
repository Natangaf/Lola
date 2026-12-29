// Album com senha na Cloudflare. Mesmo contrato do servidor local:
// POST /api/entrar {senha} -> {fotos}; GET /api/capa; GET /api/foto/:n (com cookie).
// As fotos sobem junto do site, na pasta /privado, que so este codigo le.

export interface Env {
  ASSETS: { fetch(pedido: Request): Promise<Response> };
  SENHA_ALBUM?: string;
}

/** Guarda a contagem de erros e a chave das sessoes (no site, um Durable Object). */
export interface Porteiro {
  tentar(ip: string, acertou: boolean): Promise<boolean>;
  chave(): Promise<string>;
}

export type Estado = Record<string, { falhas: number; desde: number }>;

const LIMITE_POR_VISITANTE = { falhas: 5, janela: 10 * 60 * 1000 };
// 40 erros por hora no total: varrer as 10 mil senhas levaria mais de dez dias
const LIMITE_GERAL = { falhas: 40, janela: 60 * 60 * 1000 };
const SESSAO_MS = 24 * 60 * 60 * 1000;
const CORPO_MAXIMO = 200;
const TODOS = "*";

const limiteDe = (quem: string) => (quem === TODOS ? LIMITE_GERAL : LIMITE_POR_VISITANTE);

/** Decide se a tentativa esta bloqueada e devolve a nova contagem. */
export function contar(estado: Estado, ip: string, acertou: boolean, agora: number): { estado: Estado; bloqueado: boolean } {
  const validas: Estado = Object.fromEntries(
    Object.entries(estado).filter(([quem, v]) => agora - v.desde < limiteDe(quem).janela),
  );
  const bloqueado = [ip, TODOS].some((quem) => (validas[quem]?.falhas ?? 0) >= limiteDe(quem).falhas);
  if (bloqueado) return { estado: validas, bloqueado };
  if (acertou) {
    const { [ip]: _perdoado, ...resto } = validas;
    return { estado: resto, bloqueado };
  }
  const somar = (quem: string) => ({ falhas: (validas[quem]?.falhas ?? 0) + 1, desde: validas[quem]?.desde ?? agora });
  return { estado: { ...validas, [ip]: somar(ip), [TODOS]: somar(TODOS) }, bloqueado };
}

const texto = new TextEncoder();
const emHex = (dados: ArrayBuffer): string => [...new Uint8Array(dados)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function assinar(chave: string, mensagem: string): Promise<string> {
  const segredo = await crypto.subtle.importKey("raw", texto.encode(chave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return emHex(await crypto.subtle.sign("HMAC", segredo, texto.encode(mensagem)));
}

/** Comparacao sem atalho: o tempo gasto nao conta onde a diferenca esta. */
function iguais(a: string, b: string): boolean {
  let diferenca = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diferenca === 0;
}

const responder = (status: number, corpo: object, extra: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });

interface Lista {
  capa: number;
  fotos: string[];
}

const interno = (pedido: Request, caminho: string): Request => new Request(new URL(caminho, pedido.url));

async function lerLista(pedido: Request, env: Env): Promise<Lista> {
  const resposta = await env.ASSETS.fetch(interno(pedido, "/privado/lista.json"));
  if (!resposta.ok) throw new Error("lista de fotos ausente");
  return (await resposta.json()) as Lista;
}

async function enviarFoto(pedido: Request, env: Env, nome: string | undefined, cache: string): Promise<Response> {
  if (!nome) return responder(404, { erro: "Foto não encontrada." });
  const resposta = await env.ASSETS.fetch(interno(pedido, `/privado/${nome}`));
  if (!resposta.ok) return responder(404, { erro: "Foto não encontrada." });
  return new Response(resposta.body, { headers: { "Content-Type": "image/jpeg", "Cache-Control": cache } });
}

async function lerSenha(pedido: Request): Promise<string> {
  const corpo = await pedido.text();
  if (corpo.length > CORPO_MAXIMO) return "";
  try {
    const { senha } = JSON.parse(corpo) as { senha?: unknown };
    return typeof senha === "string" ? senha : "";
  } catch {
    return "";
  }
}

async function entrar(pedido: Request, env: Env, porteiro: Porteiro): Promise<Response> {
  if (!env.SENHA_ALBUM) return responder(503, { erro: "A senha do álbum ainda não foi configurada." });
  const ip = pedido.headers.get("CF-Connecting-IP") ?? "?";
  const acertou = iguais(await lerSenha(pedido), env.SENHA_ALBUM);
  if (await porteiro.tentar(ip, acertou)) return responder(429, { erro: "Muitas tentativas. Espere um pouco." });
  if (!acertou) return responder(401, { erro: "Não é esse o dia. Tente de novo." });

  const validade = String(Date.now() + SESSAO_MS);
  const cookie = `album=${validade}.${await assinar(await porteiro.chave(), validade)}`;
  const { fotos } = await lerLista(pedido, env);
  return responder(200, { fotos: fotos.map((_, i) => `/api/foto/${i}`) }, {
    "Set-Cookie": `${cookie}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${SESSAO_MS / 1000}`,
  });
}

async function temSessao(pedido: Request, porteiro: Porteiro): Promise<boolean> {
  const achado = /(?:^|;\s*)album=(\d+)\.([0-9a-f]+)/.exec(pedido.headers.get("Cookie") ?? "");
  if (!achado || Number(achado[1]) < Date.now()) return false;
  return iguais(achado[2], await assinar(await porteiro.chave(), achado[1]));
}

/** So o que faz parte do site e servido; todo o resto responde 404. */
const publico = (caminho: string): boolean =>
  !caminho.includes("%") && (caminho === "/" || caminho === "/index.html" || /^\/(assets|flores)\/[\w.-]+$/.test(caminho));

export async function atender(pedido: Request, env: Env, porteiro: Porteiro): Promise<Response> {
  const rota = new URL(pedido.url).pathname;
  try {
    if (pedido.method === "POST" && rota === "/api/entrar") return await entrar(pedido, env, porteiro);
    if (pedido.method !== "GET" && pedido.method !== "HEAD") return responder(405, { erro: "Método não permitido." });
    if (rota === "/api/capa") {
      const { capa, fotos } = await lerLista(pedido, env);
      return await enviarFoto(pedido, env, fotos[capa] ?? fotos[0], "public, max-age=3600");
    }
    const numero = /^\/api\/foto\/(\d+)$/.exec(rota)?.[1];
    if (numero !== undefined) {
      if (!(await temSessao(pedido, porteiro))) return responder(401, { erro: "Digite a senha primeiro." });
      const { fotos } = await lerLista(pedido, env);
      return await enviarFoto(pedido, env, fotos[Number(numero)], "private, max-age=3600");
    }
    return publico(rota) ? await env.ASSETS.fetch(pedido) : responder(404, { erro: "Não encontrado." });
  } catch (erro) {
    console.error("[album]", erro);
    return responder(500, { erro: "Erro no álbum." });
  }
}
