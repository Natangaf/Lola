import { useEffect, useRef, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import ButtonV2 from "@sudesteonline/ui-web/ButtonV2";
import InputOTP from "@sudesteonline/ui-web/InputOTP";
import { atraso, revelar, useMovimentoReduzido } from "../componentes/efeitos.tsx";

const TEMPO_SLIDE_MS = 3500;
// "moinho" lembra Holambra; "arco" e a versao anterior, guardada
const FORMATO_CAPA: "moinho" | "arco" = "moinho";
const TRELICA = [-34, -48, -62, -76].map((y) => `M0 ${y}H22`).join("");

interface NoivadoProps {
  fotos: string[] | null;
  aoAbrir: (fotos: string[]) => void;
}

/** Foto dentro do moinho: torre com cupula e quatro pas girando. */
function Moinho() {
  return (
    <span className="moinho">
      <span className="moinho__torre" />
      <svg className="moinho__contorno" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 100L20 15Q28 1 50 0Q72 1 80 15L100 100" />
      </svg>
      <svg className="moinho__pas" viewBox="-100 -100 200 200" aria-hidden="true">
        <g className="helice">
          {[45, 135, 225, 315].map((giro) => (
            <g key={giro} transform={`rotate(${giro})`}>
              <path className="moinho__vela" d="M0 -20H22V-92H0Z" />
              <path d={`M0 0V-96M11 -20V-92${TRELICA}`} />
            </g>
          ))}
        </g>
        <circle r="9" />
      </svg>
    </span>
  );
}

function Arco() {
  return (
    <span className="capa__arco">
      <span className="capa__foto" />
      <svg className="aliancas" viewBox="0 0 120 66" aria-hidden="true">
        <circle cx="48" cy="40" r="22" /><circle cx="72" cy="40" r="22" /><path d="M42 12l6-9h12l6 9-12 8z" />
      </svg>
      <span className="nomes">NATÃ &amp; LOLA</span>
    </span>
  );
}

/** Tocar em qualquer ponto da capa pede a senha. */
function Capa({ aoClicar }: { aoClicar: () => void }) {
  return (
    <button type="button" className={`capa capa--${FORMATO_CAPA}`} onClick={aoClicar}>
      {FORMATO_CAPA === "moinho" ? (<><span className="nomes">NATÃ &amp; LOLA</span><Moinho /></>) : <Arco />}
      <svg className="capa__onda" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 20V17Q50 -5 100 17V20Z" />
      </svg>
      <svg className="arco" viewBox="0 0 390 170" role="img" aria-label="Noivado">
        <path id="curva" d="M6 140Q195 96 384 140" fill="none" />
        <text textAnchor="middle"><textPath href="#curva" startOffset="50%">NOIVADO</textPath></text>
      </svg>
      <span className="capa__dica"><span>Clique para ver mais</span></span>
    </button>
  );
}

function Cadeado({ aoAbrir }: Pick<NoivadoProps, "aoAbrir">) {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(senha: string) {
    setEnviando(true);
    setErro("");
    try {
      const resposta = await fetch("/api/entrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      const corpo = (await resposta.json()) as { fotos?: string[]; erro?: string };
      if (resposta.ok && corpo.fotos) return aoAbrir(corpo.fotos);
      setErro(corpo.erro ?? "Não deu para abrir o álbum.");
    } catch (falha) {
      console.error(falha);
      setErro("Não deu para abrir o álbum. Tente de novo.");
    }
    setCodigo("");
    setEnviando(false);
  }

  return (
    <div className="cadeado">
      <label htmlFor="senha">Digite o nosso dia para ver as fotos</label>
      <div className="otp-casamento">
        <InputOTP id="senha" length={4} value={codigo} onChange={setCodigo} onComplete={entrar} disabled={enviando} hasError={!!erro} width="240px" ariaLabel="Senha do álbum" />
      </div>
      <p className="aviso" role="alert">{erro}</p>
    </div>
  );
}

function Album({ fotos }: { fotos: string[] }) {
  const [posicao, setPosicao] = useState(0);
  const reduzido = useMovimentoReduzido();
  const ir = (nova: number) => setPosicao((nova + fotos.length) % fotos.length);

  useEffect(() => {
    if (reduzido || fotos.length < 2) return;
    const proxima = setTimeout(() => setPosicao((atual) => (atual + 1) % fotos.length), TEMPO_SLIDE_MS);
    return () => clearTimeout(proxima);
  }, [posicao, reduzido, fotos.length]);

  if (!fotos.length) return <p className="aviso">Nenhuma foto na pasta configurada em PASTA_FOTOS.</p>;

  return (
    <div className="passador">
      <div className="moldura" data-revelar="" ref={revelar}>
        <img key={posicao} src={fotos[posicao]} alt={`Foto ${posicao + 1} do noivado`} />
      </div>
      <div className="controles dourado">
        <ButtonV2 kind="primary" accentColor="#c6a46a" width="48px" height="48px" padding="0" value="‹" aria-label="Foto anterior" onClick={() => ir(posicao - 1)} />
        <span>{posicao + 1} de {fotos.length}</span>
        <ButtonV2 kind="primary" accentColor="#c6a46a" width="48px" height="48px" padding="0" value="›" aria-label="Próxima foto" onClick={() => ir(posicao + 1)} />
      </div>
      <h2 className="titulo-galeria" data-revelar="" ref={revelar}>Momentos que guardamos</h2>
      <div className="mosaico">
        {fotos.map((foto, i) => (
          <img key={foto} src={foto} alt={`Foto ${i + 1} do noivado`} loading="lazy" data-revelar="" ref={revelar} style={atraso(i)} />
        ))}
      </div>
    </div>
  );
}

export function Noivado({ fotos, aoAbrir }: NoivadoProps) {
  const modal = useRef<HTMLDialogElement>(null);
  const historico = useHistory();
  const verFotos = () => historico.push("/noivado/fotos");

  return (
    <section className="tela noivado noivado--capa">
      <Capa aoClicar={() => (fotos ? verFotos() : modal.current?.showModal())} />
      <dialog className="modal" ref={modal} aria-label="Senha do álbum">
        <Cadeado aoAbrir={(novas) => { aoAbrir(novas); verFotos(); }} />
        <button type="button" className="modal__fechar" aria-label="Fechar" onClick={() => modal.current?.close()}>×</button>
      </dialog>
    </section>
  );
}

/** Pagina propria das fotos, sem a capa. */
export function NoivadoFotos({ fotos }: { fotos: string[] }) {
  return (
    <section className="tela noivado noivado--fotos">
      <Link className="voltar" to="/noivado">‹ Capa</Link>
      <h1 data-revelar="" ref={revelar}>Um novo capítulo começa</h1>
      <p data-revelar="" ref={revelar}>Cada foto desse dia, guardada pra sempre.</p>
      <Album fotos={fotos} />
    </section>
  );
}
