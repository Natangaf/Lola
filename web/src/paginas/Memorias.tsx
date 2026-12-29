// As lembrancas antigas do site, refeitas em React com as cores do casamento.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import ButtonV2 from "@sudesteonline/ui-web/ButtonV2";
import "../estilos/memorias.css";

const CORACAO = "M12 21s-9-5.6-9-12.2A5 5 0 0 1 12 5.7a5 5 0 0 1 9 3.1C21 15.4 12 21 12 21z";

function Memoria({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="tela memoria">
      <Link className="voltar" to="/lembrancas">‹ Lembranças</Link>
      <h1 className="script">{titulo}</h1>
      {children}
    </section>
  );
}

export function Assembleia() {
  // cada clique conta um disparo; a chave reinicia as animacoes
  const [disparo, setDisparo] = useState(0);
  const impressa = disparo > 0;

  return (
    <section className="assembleia">
      <Link className="voltar" to="/lembrancas">‹ Lembranças</Link>
      {impressa ? (
        <section className="text fade-in-text" key={disparo}>
          <h2>Eu te amo </h2>
          <h2>Lola</h2>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={CORACAO} /></svg>
        </section>
      ) : (
        <h2 className="text">Clique pra imprimir</h2>
      )}
      <div className="polaroid-camera">
        <button type="button" aria-label="Imprimir a foto" onClick={() => setDisparo((n) => n + 1)} />
        <div className="lens"><div className="reflection" /></div>
        <div className="flash" />
        <div className="stripes" />
        <div className="bottom"><div className="bottom-front" /></div>
        <div className="slot" />
        <div className="shadow" />
        <div key={disparo} className={impressa ? "photo eject-photo" : "photo"} role="img" aria-label="Nós dois na primeira assembleia" />
      </div>
    </section>
  );
}

export function Cartao() {
  const [aberto, setAberto] = useState(false);

  return (
    <Memoria titulo="Cartão">
      <button type="button" className="envelope" aria-pressed={aberto} onClick={() => setAberto((v) => !v)}>
        <span className="envelope__cartao">
          <span>Você é Preciosa<br />Te Amo</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={CORACAO} /></svg>
          <small>Lola</small>
        </span>
        <span className="envelope__frente" />
      </button>
      <p className="recado">Toque no envelope</p>
    </Memoria>
  );
}

export function Esqueci() {
  const [aberto, setAberto] = useState(false);

  return (
    <Memoria titulo="Não me esqueci">
      <button type="button" className="partido" aria-pressed={aberto} onClick={() => setAberto((v) => !v)}>
        <span className="partido__recado">Te amo Muinto</span>
        <svg className="partido__metade partido__metade--esquerda" viewBox="0 0 24 24" aria-hidden="true"><path d={CORACAO} /></svg>
        <svg className="partido__metade partido__metade--direita" viewBox="0 0 24 24" aria-hidden="true"><path d={CORACAO} /></svg>
      </button>
      <p className="recado">Toque no coração</p>
    </Memoria>
  );
}

const GIF_PERGUNTA = "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExcDdtZ2JiZDR0a3lvMWF4OG8yc3p6Ymdvd3g2d245amdveDhyYmx6eCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/cLS1cfxvGOPVpf9g3y/giphy.gif";
const GIF_SIM = "https://media0.giphy.com/media/T86i6yDyOYz7J6dPhf/giphy.gif";

export function MeAma() {
  const [respondeu, setRespondeu] = useState(false);
  const [fuga, setFuga] = useState({ x: 0, y: 0 });

  // o "nao" foge, mas sem sair da tela
  function fugir() {
    const alcanceX = Math.min(window.innerWidth / 2 - 100, 320);
    setFuga({ x: (Math.random() * 2 - 1) * alcanceX, y: (Math.random() * 2 - 1) * 180 });
  }

  if (respondeu) {
    return (
      <Memoria titulo="Que bom que você sabe!!">
        <img className="gif" src={GIF_SIM} alt="Comemoração" />
      </Memoria>
    );
  }

  return (
    <Memoria titulo="Você me ama?">
      <p className="pergunta">O Natã ama mais que você? Seja sincera!</p>
      <img className="gif" src={GIF_PERGUNTA} alt="Desenho fofo" />
      <div className="respostas">
        <span className="dourado">
          <ButtonV2 kind="primary" accentColor="#c6a46a" width="auto" height="52px" value="Sim ele ama" onClick={() => setRespondeu(true)} />
        </span>
        <button type="button" className="fujao" style={{ transform: `translate(${fuga.x}px, ${fuga.y}px)` }} onPointerEnter={fugir} onPointerDown={fugir} onClick={fugir}>
          Não, eu amo mais!
        </button>
      </div>
    </Memoria>
  );
}
