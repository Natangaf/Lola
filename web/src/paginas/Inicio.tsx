import { useCallback, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import ButtonV2 from "@sudesteonline/ui-web/ButtonV2";
import casal from "../assets/casal.svg";
import { Abertura } from "../componentes/Abertura.tsx";
import { Petalas, revelar } from "../componentes/efeitos.tsx";
import { Relogio } from "../componentes/Relogio.tsx";
import { DATA_CASAMENTO, calcularContagem, type Contagem } from "../lib/contagem.ts";

function useContagem(): Contagem {
  const [contagem, setContagem] = useState(() => calcularContagem(DATA_CASAMENTO, Date.now()));
  useEffect(() => {
    const relogio = setInterval(() => setContagem(calcularContagem(DATA_CASAMENTO, Date.now())), 1000);
    return () => clearInterval(relogio);
  }, []);
  return contagem;
}

// a abertura passa uma vez por visita; trocar de aba nao repete
let aberturaVista = false;

export function Inicio() {
  const [vista, setVista] = useState(aberturaVista);
  const terminar = useCallback(() => { aberturaVista = true; setVista(true); }, []);
  return vista ? <Casamento /> : <Abertura aoTerminar={terminar} />;
}

function Casamento() {
  const contagem = useContagem();
  const historico = useHistory();

  return (
    <section className="tela hero">
      <h1 className="script">Nosso<br />
        <span className="risco">
          Casamento
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6.5 C 18 3.2, 42 8.4, 66 5.2 S 90 3.6, 99 5.4" /></svg>
        </span>
      </h1>
      <img className="arte" data-revelar="" ref={revelar} src={casal} width={600} height={520} alt="Natã e Lola dançando dentro de um coração" />
      <div className="chamada">
        <div data-revelar="" ref={revelar}>
          <Relogio contagem={contagem} />
        </div>
        <span className="dourado" data-revelar="" ref={revelar}>
          <ButtonV2 kind="primary" accentColor="#c6a46a" width="auto" height="52px" value="NOSSAS LEMBRANÇAS" onClick={() => historico.push("/lembrancas")} />
        </span>
      </div>
      <Petalas />
    </section>
  );
}
