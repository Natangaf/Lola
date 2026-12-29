// Efeitos do site. Entrada, revelar e petalas seguem receitas da skill
// motionsites-web-builder (MotionSites, licenca MIT).
import { useEffect, useMemo, useState, type CSSProperties } from "react";

const CONSULTA_CALMA = "(prefers-reduced-motion: reduce)";

export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(() => window.matchMedia(CONSULTA_CALMA).matches);
  useEffect(() => {
    const consulta = window.matchMedia(CONSULTA_CALMA);
    const atualizar = () => setReduzido(consulta.matches);
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);
  return reduzido;
}

let olho: IntersectionObserver | undefined;

/** ref para quem tem data-revelar: aparece quando entra na tela. */
export function revelar(el: Element | null): void {
  if (!el) return;
  olho ??= new IntersectionObserver((entradas) => entradas.forEach((entrada) => {
    if (!entrada.isIntersecting) return;
    entrada.target.setAttribute("data-visto", "");
    olho?.unobserve(entrada.target);
  }), { rootMargin: "0px 0px -100px 0px" });
  olho.observe(el);
}

/** atraso em escada para itens de uma lista */
export function atraso(ordem: number): CSSProperties {
  return { "--d": `${(ordem % 6) * 90}ms` } as CSSProperties;
}

const TOTAL_PETALAS = 14;
const CORES_PETALAS = ["#BFA6D6", "#A8559E", "#8A2B8C", "#C6A46A"];

export function Petalas() {
  const petalas = useMemo(() => Array.from({ length: TOTAL_PETALAS }, (_, i) => {
    const duracao = 9 + Math.random() * 8;
    return {
      "--x": `${(i / TOTAL_PETALAS) * 100 + Math.random() * 5}%`,
      "--t": `${7 + Math.random() * 8}px`,
      "--dur": `${duracao}s`,
      "--atraso": `${-Math.random() * duracao}s`,
      "--vento": `${-60 + Math.random() * 120}px`,
      "--cor": CORES_PETALAS[i % CORES_PETALAS.length],
    } as CSSProperties;
  }), []);

  return (
    <div className="petalas" aria-hidden="true">
      {petalas.map((estilo, i) => <i key={i} style={estilo} />)}
    </div>
  );
}
