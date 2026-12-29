import { Link } from "react-router-dom";
import assembleia from "../assets/assembleia.jpg";
import { atraso, revelar } from "../componentes/efeitos.tsx";

const CARTOES = [
  { rota: "assembleia", nome: "Nossa primeira assembleia", frase: "Eu te amo, Lola", foto: assembleia },
  { rota: "cartao", nome: "Cartão", frase: "Tem um bilhete para você", desenho: "M3 6h18v13H3zM3 7l9 7 9-7" },
  { rota: "esqueci", nome: "Esqueci?", frase: "Não me esqueci", desenho: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" },
  { rota: "me-ama", nome: "Você me ama?", frase: "Seja sincera", desenho: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.01" },
  { rota: "flores", nome: "Flores", frase: "Para minha Lua", desenho: "M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM12 9c-3-7 3-7 0 0M15 12c7-3 7 3 0 0M12 15c3 7-3 7 0 0M9 12c-7 3-7-3 0 0" },
];

export function Lembrancas() {
  return (
    <section className="tela">
      <h1 className="script">Lembranças</h1>
      <div className="cartoes">
        {CARTOES.map(({ rota, nome, frase, foto, desenho }, i) => (
          <Link key={rota} to={`/lembrancas/${rota}`} data-revelar="" innerRef={revelar} style={atraso(i)}>
            {foto ? <img src={foto} alt="" /> : <b aria-hidden="true"><svg viewBox="0 0 24 24"><path d={desenho} /></svg></b>}
            <strong>{nome}</strong>
            <span>{frase}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
