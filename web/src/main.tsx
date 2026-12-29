import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Redirect, Route, Switch, useLocation } from "react-router-dom";
import { Dock } from "./componentes/Dock.tsx";
import { Inicio } from "./paginas/Inicio.tsx";
import { Noivado, NoivadoFotos } from "./paginas/Noivado.tsx";
import { Lembrancas } from "./paginas/Lembrancas.tsx";
import { Assembleia, Cartao, Esqueci, MeAma } from "./paginas/Memorias.tsx";
import { Flores } from "./paginas/Flores.tsx";
import "./estilos/base.css";
import "./estilos/paginas.css";

function VoltarAoTopo() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function App() {
  // fica aqui para a senha nao ser pedida de novo ao trocar de aba
  const [fotos, setFotos] = useState<string[] | null>(null);

  return (
    <HashRouter>
      <VoltarAoTopo />
      <main>
        <Switch>
          <Route exact path="/"><Inicio /></Route>
          <Route exact path="/noivado"><Noivado fotos={fotos} aoAbrir={setFotos} /></Route>
          <Route path="/noivado/fotos">{fotos ? <NoivadoFotos fotos={fotos} /> : <Redirect to="/noivado" />}</Route>
          <Route exact path="/lembrancas"><Lembrancas /></Route>
          <Route path="/lembrancas/assembleia"><Assembleia /></Route>
          <Route path="/lembrancas/cartao"><Cartao /></Route>
          <Route path="/lembrancas/esqueci"><Esqueci /></Route>
          <Route path="/lembrancas/me-ama"><MeAma /></Route>
          <Route path="/lembrancas/flores"><Flores /></Route>
          <Redirect to="/" />
        </Switch>
      </main>
      <Dock />
    </HashRouter>
  );
}

createRoot(document.getElementById("raiz")!).render(<StrictMode><App /></StrictMode>);
