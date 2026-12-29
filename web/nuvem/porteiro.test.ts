import { test } from "node:test";
import assert from "node:assert/strict";
import { atender, contar, type Estado, type Porteiro } from "./porteiro.ts";

function montar(senha = "1234") {
  let estado: Estado = {};
  const porteiro: Porteiro = {
    async tentar(ip, acertou) {
      const resultado = contar(estado, ip, acertou, 1_000_000);
      estado = resultado.estado;
      return resultado.bloqueado;
    },
    async chave() {
      return "chave-de-teste";
    },
  };
  const arquivos: Record<string, string> = {
    "/": "<html>",
    "/privado/lista.json": JSON.stringify({ capa: 1, fotos: ["0.jpg", "1.jpg"] }),
    "/privado/0.jpg": "foto zero",
    "/privado/1.jpg": "foto um",
  };
  const env = {
    SENHA_ALBUM: senha,
    ASSETS: {
      async fetch(pedido: Request) {
        const conteudo = arquivos[new URL(pedido.url).pathname];
        return conteudo === undefined ? new Response("nada", { status: 404 }) : new Response(conteudo);
      },
    },
  };
  return (caminho: string, opcoes: RequestInit = {}, ip = "1.1.1.1") =>
    atender(new Request(`https://site.test${caminho}`, { ...opcoes, headers: { "CF-Connecting-IP": ip, ...opcoes.headers } }), env, porteiro);
}

const senhaCom = (senha: string): RequestInit => ({ method: "POST", body: JSON.stringify({ senha }) });

test("senha certa lista as fotos e o cookie abre cada uma", async () => {
  const pedir = montar();
  const entrada = await pedir("/api/entrar", senhaCom("1234"));
  assert.equal(entrada.status, 200);
  assert.deepEqual(await entrada.json(), { fotos: ["/api/foto/0", "/api/foto/1"] });
  const cookie = entrada.headers.get("set-cookie")!;
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  const foto = await pedir("/api/foto/0", { headers: { Cookie: cookie.split(";")[0] } });
  assert.equal(await foto.text(), "foto zero");
});

test("sem cookie, ou com cookie inventado, a foto fica trancada", async () => {
  const pedir = montar();
  assert.equal((await pedir("/api/foto/0")).status, 401);
  assert.equal((await pedir("/api/foto/0", { headers: { Cookie: "album=9999999999999.abc" } })).status, 401);
});

test("a capa e publica, as pastas privadas nao", async () => {
  const pedir = montar();
  assert.equal(await (await pedir("/api/capa")).text(), "foto um");
  for (const caminho of ["/privado/0.jpg", "/%70rivado/0.jpg", "//privado/0.jpg", "/assets/..%2Fprivado/0.jpg", "/privado/lista.json"]) {
    assert.equal((await pedir(caminho)).status, 404, caminho);
  }
  assert.equal((await pedir("/")).status, 200);
});

test("cinco erros bloqueiam aquele visitante, mesmo acertando depois", async () => {
  const pedir = montar();
  for (let i = 0; i < 5; i++) assert.equal((await pedir("/api/entrar", senhaCom("0000"))).status, 401);
  assert.equal((await pedir("/api/entrar", senhaCom("1234"))).status, 429);
  assert.equal((await pedir("/api/entrar", senhaCom("1234"), "2.2.2.2")).status, 200);
});

test("muitos erros de enderecos diferentes fecham a porta para todos", async () => {
  const pedir = montar();
  for (let i = 0; i < 40; i++) await pedir("/api/entrar", senhaCom("0000"), `10.0.0.${i}`);
  assert.equal((await pedir("/api/entrar", senhaCom("1234"), "9.9.9.9")).status, 429);
});

test("sem a senha configurada o album nao abre", async () => {
  const pedir = montar("");
  assert.equal((await pedir("/api/entrar", senhaCom(""))).status, 503);
});
