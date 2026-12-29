// So o pedaco de "cloudflare:workers" que o worker usa.
declare module "cloudflare:workers" {
  export class DurableObject {
    protected ctx: {
      storage: {
        get<T>(chave: string): Promise<T | undefined>;
        put<T>(chave: string, valor: T): Promise<void>;
      };
    };
  }
}
