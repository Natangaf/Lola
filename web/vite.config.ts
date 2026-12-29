import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { albumLocal } from "./servidor/albumLocal.ts";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      albumLocal({ senha: env.SENHA_ALBUM, pasta: env.PASTA_FOTOS, capa: Number(env.FOTO_CAPA || 0) }),
    ],
  };
});
