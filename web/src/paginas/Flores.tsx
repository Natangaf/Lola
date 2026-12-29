import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FloresDesenho } from "./FloresDesenho.tsx";
// ?inline: os estilos das flores so valem enquanto elas estao na tela
import estilosDoJardim from "../estilos/jardim.css?inline";
import "../estilos/memorias.css";

const ESPERA_INICIAL_MS = 100;
const TITULO_SOME_MS = 216000;

function Jardim() {
  const [parado, setParado] = useState(true);
  const [titulo, setTitulo] = useState(true);

  useEffect(() => {
    const comecar = setTimeout(() => setParado(false), ESPERA_INICIAL_MS);
    const sumir = setTimeout(() => setTitulo(false), TITULO_SOME_MS);
    return () => { clearTimeout(comecar); clearTimeout(sumir); };
  }, []);

  return (
    <div className={parado ? "jardim parado" : "jardim"}>
      <style>{estilosDoJardim}</style>
      <audio src={`${import.meta.env.BASE_URL}flores/feel-it.mp3`} autoPlay />
      {titulo && (
        <h1 className="titulo">
          Essas Flores são a minha felicidade para você Lola.<br /><br />Você é a Lua que ilumina minha noite
        </h1>
      )}
      <Link className="jardim__voltar" to="/lembrancas">‹ Lembranças</Link>
      <FloresDesenho />
    </div>
  );
}

export function Flores() {
  const [noJardim, setNoJardim] = useState(false);
  if (noJardim) return <Jardim />;

  return (
    <section className="tela memoria noite">
      <Link className="voltar" to="/lembrancas">‹ Lembranças</Link>
      <p className="noite__saudacao" aria-label="Love">
        {["L", "o", "v", "e", "💖"].map((letra, i) => <span key={i} style={{ animationDelay: `${i * 0.2}s` }}>{letra}</span>)}
      </p>
      <p className="noite__frase">Para minha 🌑</p>
      <span className="dourado">
        <button type="button" className="noite__botao" onClick={() => setNoJardim(true)}>Teu Sol! ☀️</button>
      </span>
    </section>
  );
}
