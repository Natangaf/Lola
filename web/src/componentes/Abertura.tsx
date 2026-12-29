// Abertura do site: a frase sobe de tras de uma mascara, uma linha de cada vez.
import { useCallback, useEffect, useState } from "react";

const FRASE =
  "Nós somos feitos de partículas que existem desde o momento em que o Universo começou. Eu gosto de pensar que " +
  "esses átomos viajaram 14 bilhões de anos através do tempo e espaço para nos criar. Para que pudéssemos ficar " +
  "juntos e completar um ao outro.";
const PALAVRAS = FRASE.split(" ");

const ENTRE_LINHAS_MS = 220;
const ENTRE_PALAVRAS_MS = 18;
const NA_TELA_MS = 9000;
const SAIDA_MS = 800;

/** Calcula o atraso de cada palavra pela linha em que ela caiu na tela. */
function escalonar(quadro: HTMLElement | null): void {
  if (!quadro) return;
  let linha = -1;
  let topo = -1;
  quadro.querySelectorAll<HTMLElement>(".mascara").forEach((palavra, i) => {
    if (palavra.offsetTop !== topo) {
      topo = palavra.offsetTop;
      linha += 1;
    }
    palavra.style.setProperty("--d", `${300 + linha * ENTRE_LINHAS_MS + i * ENTRE_PALAVRAS_MS}ms`);
  });
}

export function Abertura({ aoTerminar }: { aoTerminar: () => void }) {
  const [saindo, setSaindo] = useState(false);
  const medir = useCallback(escalonar, []);

  useEffect(() => {
    const proximo = setTimeout(saindo ? aoTerminar : () => setSaindo(true), saindo ? SAIDA_MS : NA_TELA_MS);
    return () => clearTimeout(proximo);
  }, [saindo, aoTerminar]);

  useEffect(() => {
    const porTecla = (evento: KeyboardEvent) => {
      if (["Enter", " ", "Escape"].includes(evento.key)) aoTerminar();
    };
    window.addEventListener("keydown", porTecla);
    return () => window.removeEventListener("keydown", porTecla);
  }, [aoTerminar]);

  return (
    <section onClick={aoTerminar} className={saindo ? "tela abertura abertura--saindo" : "tela abertura"}>
      <blockquote aria-label={FRASE} ref={medir}>
        {PALAVRAS.map((palavra, i) => (
          <span key={i} aria-hidden="true">
            <span className="mascara"><span>{palavra}</span></span>{" "}
          </span>
        ))}
      </blockquote>
    </section>
  );
}
