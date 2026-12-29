// Relogio split-flap de Jan Kohlbach (https://codepen.io/jankohlbach/pen/zYGaKLO,
// licenca MIT), reescrito em React para a contagem ate o casamento.
import { useEffect, useState } from "react";
import { useMovimentoReduzido } from "./efeitos.tsx";
import type { Contagem } from "../lib/contagem.ts";

const VIRADA_MS = 600;
const GRUPOS: { parte: keyof Contagem; rotulo: string; casas: number }[] = [
  { parte: "dias", rotulo: "dias", casas: 3 },
  { parte: "horas", rotulo: "horas", casas: 2 },
  { parte: "minutos", rotulo: "min", casas: 2 },
  { parte: "segundos", rotulo: "seg", casas: 2 },
];

/** Uma plaquinha: a aba de cima cai com o numero antigo e a de baixo sobe com o novo. */
function Numero({ valor }: { valor: string }) {
  const [assentado, setAssentado] = useState(valor);
  const reduzido = useMovimentoReduzido();
  const anterior = reduzido ? valor : assentado;
  const virando = anterior !== valor;

  useEffect(() => {
    if (!virando) return;
    const fim = setTimeout(() => setAssentado(valor), VIRADA_MS);
    return () => clearTimeout(fim);
  }, [valor, virando]);

  return (
    <span className="numero">
      <span className="numero__camada numero__cima">{valor}</span>
      <span className="numero__camada numero__baixo">{anterior}</span>
      {virando && (
        <>
          <span key={`frente-${valor}`} className="numero__camada numero__aba numero__frente">{anterior}</span>
          <span key={`verso-${valor}`} className="numero__camada numero__aba numero__verso">{valor}</span>
        </>
      )}
    </span>
  );
}

export function Relogio({ contagem }: { contagem: Contagem }) {
  const falado = `Faltam ${contagem.dias} dias, ${contagem.horas} horas e ${contagem.minutos} minutos`;

  return (
    <div className="relogio" role="timer" aria-label={falado}>
      {GRUPOS.map(({ parte, rotulo, casas }) => (
        <div key={parte} className="relogio__grupo" aria-hidden="true">
          <div className="relogio__placas">
            {[...String(contagem[parte]).padStart(casas, "0")].map((digito, i, todos) => (
              // a chave conta da direita, para a unidade continuar sendo a mesma plaqueta
              <Numero key={todos.length - i} valor={digito} />
            ))}
          </div>
          <span className="relogio__rotulo">{rotulo}</span>
        </div>
      ))}
    </div>
  );
}
