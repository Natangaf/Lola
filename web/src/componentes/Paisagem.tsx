// Fundo do inicio: campos de Holambra em camadas que andam em ritmos diferentes.
import { useEffect, useRef } from "react";
import { useMovimentoReduzido } from "./efeitos.tsx";

const TULIPAS = Array.from({ length: 64 }, (_, i) => ({
  x: i * 19 + (i % 3) * 5,
  y: 232 + ((i * 37) % 52),
  cor: ["#8a2b8c", "#a8559e", "#bfa6d6"][i % 3],
}));

export function Paisagem() {
  const raiz = useRef<HTMLDivElement>(null);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    if (reduzido) return;
    let quadro = 0;
    let lado = 0;
    function desenhar() {
      quadro = 0;
      raiz.current?.style.setProperty("--y", String(Math.round(window.scrollY)));
      raiz.current?.style.setProperty("--x", lado.toFixed(3));
    }
    const pedirQuadro = () => { quadro ||= requestAnimationFrame(desenhar); };
    const acompanhar = (evento: PointerEvent) => { lado = evento.clientX / window.innerWidth - 0.5; pedirQuadro(); };
    window.addEventListener("scroll", pedirQuadro, { passive: true });
    window.addEventListener("pointermove", acompanhar, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", pedirQuadro);
      window.removeEventListener("pointermove", acompanhar);
    };
  }, [reduzido]);

  return (
    <div className="paisagem" ref={raiz} aria-hidden="true">
      <svg className="camada camada--longe" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
        <path className="morro" d="M0 190Q260 120 560 170T1200 140V300H0Z" />
        <g transform="translate(720 70)">
          <path className="torre" d="M-30 100L-17 24Q0 6 17 24L30 100Z" />
          <g transform="translate(0 24)">
            <g className="helice">
              {[45, 135, 225, 315].map((giro) => <path key={giro} d="M0 0V-62M0 -16H13V-60H0" transform={`rotate(${giro})`} />)}
            </g>
          </g>
        </g>
      </svg>
      <svg className="camada camada--meio" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
        <path className="morro" d="M0 236Q300 180 640 225T1200 205V300H0Z" />
      </svg>
      <svg className="camada camada--perto" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
        {TULIPAS.map(({ x, y, cor }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path className="haste" d="M0 0V70M0 40Q-12 32 -10 14" />
            <path d="M-8 -16L-4 -8L0 -18L4 -8L8 -16Q11 2 0 4Q-11 2 -8 -16Z" fill={cor} />
          </g>
        ))}
      </svg>
    </div>
  );
}
