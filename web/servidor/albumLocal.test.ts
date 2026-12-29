import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { criarAlbum, listarFotos } from "./albumLocal.ts";

let pasta: string;
let servidor: Server;
let base: string;
let relogio = 0;

const entrar = (senha: string) => fetch(`${base}/entrar`, { method: "POST", body: JSON.stringify({ senha }) });

before(async () => {
  pasta = mkdtempSync(join(tmpdir(), "album-"));
  writeFileSync(join(pasta, "b.jpg"), "foto-dois");
  writeFileSync(join(pasta, "a.jpg"), "foto-um");
  writeFileSync(join(pasta, "c.jpg"), "foto-um"); // repetida
  writeFileSync(join(pasta, "leia.txt"), "nao e foto");
  const album = criarAlbum({ senha: "1234", pasta, agora: () => relogio });
  servidor = createServer((req, res) => void album(req, res));
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(() => {
  servidor.close();
  rmSync(pasta, { recursive: true, force: true });
});

test("lista so as fotos, em ordem e sem repetir", () => {
  assert.deepEqual(listarFotos(pasta), [join(pasta, "a.jpg"), join(pasta, "b.jpg")]);
});

test("foto sem senha nao abre, mas a capa abre", async () => {
  assert.equal((await fetch(`${base}/foto/0`)).status, 401);
  assert.equal(await (await fetch(`${base}/capa`)).text(), "foto-um");
});

test("senha certa devolve a lista e libera as fotos", async () => {
  const resposta = await entrar("1234");
  assert.deepEqual(await resposta.json(), { fotos: ["/api/foto/0", "/api/foto/1"] });
  const cookie = resposta.headers.get("set-cookie")!.split(";")[0];
  const foto = await fetch(`${base}/foto/1`, { headers: { cookie } });
  assert.equal(await foto.text(), "foto-dois");
});

test("trava depois de cinco erros e libera apos dez minutos", async () => {
  for (let i = 0; i < 5; i++) assert.equal((await entrar("0000")).status, 401);
  assert.equal((await entrar("1234")).status, 429);
  relogio += 10 * 60 * 1000;
  assert.equal((await entrar("1234")).status, 200);
});
