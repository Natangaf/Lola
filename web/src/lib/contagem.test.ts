import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularContagem } from "./contagem.ts";

const alvo = new Date("2027-11-06T00:00:00");

test("separa o que falta em dias, horas, minutos e segundos", () => {
  const agora = alvo.getTime() - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
  assert.deepEqual(calcularContagem(alvo, agora), { dias: 2, horas: 3, minutos: 4, segundos: 5 });
});

test("depois do casamento a contagem para em zero", () => {
  assert.deepEqual(calcularContagem(alvo, alvo.getTime() + 60000), { dias: 0, horas: 0, minutos: 0, segundos: 0 });
});
