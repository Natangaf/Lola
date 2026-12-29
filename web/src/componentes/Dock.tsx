// Menu flutuante com "dock magnification": o icone perto do ponteiro cresce, os
// vizinhos crescem menos, aparece o nome, e o clique da um pulinho.
// Adaptado do script que o Natã enviou, para o React cuidar da marcacao.
import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { animate, createAnimatable } from "animejs";
import { useMovimentoReduzido } from "./efeitos.tsx";

// valores baixos de proposito: a ampliacao grande do script original ficou artificial aqui
const ESCALA_MAXIMA = 1.25;
const ALCANCE = 2;

const SECOES = [
  { rota: "/lembrancas", nome: "Lembranças", desenho: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-5-7-3-4 0M12 7c2-5 7-3 4 0" },
  { rota: "/", nome: "Início", desenho: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z" },
  { rota: "/noivado", nome: "Noivado", desenho: "M12 8a6 6 0 1 0 0 12 6 6 0 1 0 0-12zM9 3h6l-3 4z" },
];

function ampliarDock(barra: HTMLElement): () => void {
  const vao = parseFloat(getComputedStyle(barra).columnGap) || 0;
  const itens = [...barra.querySelectorAll<HTMLAnchorElement>("a")].map((link) => {
    const icone = link.querySelector<HTMLElement>(".dock__icone")!;
    return {
      link,
      icone,
      rotulo: link.querySelector<HTMLElement>(".dock__rotulo")!,
      base: link.offsetWidth,
      vaga: createAnimatable(link, { width: 250, ease: "out(3)" }),
      cresce: createAnimatable(icone, { scale: 250, ease: "out(3)" }),
    };
  });
  const total = itens.reduce((soma, it) => soma + it.base, 0) + vao * (itens.length - 1);
  // centro de cada icone parado, medido a partir do centro da barra
  const centros = itens.map((it, i) => -total / 2 + itens.slice(0, i).reduce((soma, a) => soma + a.base + vao, 0) + it.base / 2);
  let rotulado = -1;

  function ampliar(px: number | null) {
    const caixa = barra.getBoundingClientRect();
    const meio = caixa.left + caixa.width / 2;
    const unidade = itens[0].base + vao;
    const forcas = centros.map((centro) => {
      if (px === null) return 0;
      const distancia = Math.abs(px - (meio + centro)) / (unidade * ALCANCE);
      return distancia < 1 ? (1 + Math.cos(Math.PI * distancia)) / 2 : 0;
    });
    const maior = Math.max(...forcas);
    const perto = maior > 0.5 ? forcas.indexOf(maior) : -1;
    const duracao = px === null ? 450 : 300;
    const curva = "out(3)";

    itens.forEach((it, i) => {
      const escala = 1 + (ESCALA_MAXIMA - 1) * forcas[i];
      it.vaga.width(it.base * escala, duracao, curva);
      it.cresce.scale(escala, duracao, curva);
      it.rotulo.style.marginBottom = `${8 + it.base * (escala - 1)}px`;
      if ((i === perto) !== (i === rotulado)) {
        animate(it.rotulo, { opacity: i === perto ? 1 : 0, y: i === perto ? [6, 0] : 0, duration: 200, ease: "out(2)" });
      }
    });
    rotulado = perto;
  }

  const aoMover = (e: PointerEvent) => { if (e.pointerType !== "touch") ampliar(e.clientX); };
  const aoSair = (e: PointerEvent) => { if (e.pointerType !== "touch") ampliar(null); };
  const pulinhos = itens.map((it) => {
    const pular = () => animate(it.icone, { y: [0, -it.base * 0.18, 0], duration: 420, ease: "out(2)" });
    it.link.addEventListener("click", pular);
    return () => it.link.removeEventListener("click", pular);
  });
  barra.addEventListener("pointermove", aoMover);
  barra.addEventListener("pointerleave", aoSair);

  return () => {
    barra.removeEventListener("pointermove", aoMover);
    barra.removeEventListener("pointerleave", aoSair);
    pulinhos.forEach((desligar) => desligar());
    itens.forEach((it) => { it.vaga.revert(); it.cresce.revert(); });
  };
}

export function Dock() {
  const barra = useRef<HTMLElement>(null);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    if (reduzido || !barra.current) return;
    return ampliarDock(barra.current);
  }, [reduzido]);

  return (
    <nav className="barra" ref={barra} aria-label="Seções do site">
      {SECOES.map(({ rota, nome, desenho }) => (
        <NavLink key={rota} to={rota} exact={rota === "/"} aria-label={nome}>
          <span className="dock__icone"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={desenho} /></svg></span>
          <span className="dock__rotulo" aria-hidden="true">{nome}</span>
        </NavLink>
      ))}
    </nav>
  );
}
