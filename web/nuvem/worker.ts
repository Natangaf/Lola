// Entrada do site na Cloudflare. A logica fica em porteiro.ts, onde tem teste.
import { DurableObject } from "cloudflare:workers";
import { atender, contar, type Env, type Estado, type Porteiro as Contrato } from "./porteiro.ts";

interface Ambiente extends Env {
  PORTEIRO: { idFromName(nome: string): unknown; get(id: unknown): Contrato };
}

/** Uma unica instancia: conta os erros de senha e guarda a chave das sessoes. */
export class Porteiro extends DurableObject implements Contrato {
  async tentar(ip: string, acertou: boolean): Promise<boolean> {
    const antes = (await this.ctx.storage.get<Estado>("tentativas")) ?? {};
    const { estado, bloqueado } = contar(antes, ip, acertou, Date.now());
    await this.ctx.storage.put("tentativas", estado);
    return bloqueado;
  }

  async chave(): Promise<string> {
    let chave = await this.ctx.storage.get<string>("chave");
    if (!chave) {
      chave = `${crypto.randomUUID()}${crypto.randomUUID()}`;
      await this.ctx.storage.put("chave", chave);
    }
    return chave;
  }
}

export default {
  fetch(pedido: Request, env: Ambiente): Promise<Response> {
    return atender(pedido, env, env.PORTEIRO.get(env.PORTEIRO.idFromName("album")));
  },
};
