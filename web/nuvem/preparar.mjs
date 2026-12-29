// Depois do build: coloca as fotos em dist/privado, que so o worker le.
// As fotos vao para a Cloudflare, nunca para o git (dist/ e ignorado).
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { listarFotos } from "../servidor/albumLocal.ts";

const pasta = process.env.PASTA_FOTOS;
if (!pasta) throw new Error("Falta PASTA_FOTOS no .env.local");
const fotos = listarFotos(resolve(pasta));
if (!fotos.length) throw new Error(`Nenhuma foto em ${pasta}`);
const outras = fotos.filter((f) => ![".jpg", ".jpeg"].includes(extname(f).toLowerCase()));
if (outras.length) throw new Error(`So JPG e publicado; converta: ${outras.join(", ")}`);

const destino = resolve("dist/privado");
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
const nomes = fotos.map((origem, i) => {
  copyFileSync(origem, resolve(destino, `${i}.jpg`));
  return `${i}.jpg`;
});
writeFileSync(resolve(destino, "lista.json"), JSON.stringify({ capa: Number(process.env.FOTO_CAPA || 0), fotos: nomes }));
console.log(`${nomes.length} fotos preparadas para publicar`);
