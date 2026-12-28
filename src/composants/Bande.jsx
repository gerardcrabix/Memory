// Les bandes de couleur, communes à toutes les pages.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icone } from './Icone.jsx';

const PAGE = 40;

export function Bande({ theme: t, resume, L = [], n = L.length || null, rendre, ouverte = false, children }) {
  const [ouvert, setOuvert] = useState(ouverte);
  const [max, setMax] = useState(PAGE);
  const suite = L.length - max;
  const sous = resume ?? t.aide;
  return (
    <section className={`bande b-${t.id}`} aria-label={t.nom}>
      <h2><button className="bande-tete" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
        <Icone nom={t.icone} taille={26} /><span>{t.nom}{!ouvert && sous && <small>{sous}</small>}</span>{n != null && <b>{n}</b>}<span className="chevron" aria-hidden="true" />
      </button></h2>
      {ouvert && (children ? <div className="bande-corps">{children}</div> : <ul>{L.slice(0, max).map(rendre)}</ul>)}
      {ouvert && suite > 0 && <button className="bande-tout" onClick={() => setMax(max + PAGE)}>{suite > PAGE ? `Voir ${PAGE} de plus (reste ${suite})` : `Voir la suite (${suite})`}</button>}
    </section>
  );
}
export const BandeLien = ({ theme: t, vers, resume = t.aide, n }) => (
  <section className={`bande b-${t.id}`}>
    <Link className="bande-tete" to={vers}><Icone nom={t.icone} taille={26} /><span>{t.nom}{resume && <small>{resume}</small>}</span>{n != null && <b>{n}</b>}<span className="chevron" aria-hidden="true" /></Link>
  </section>
);
// Une ligne qui mène à une autre page.
export const Rangee = ({ vers, titre, sous, bout }) => (
  <li><Link className="rangee" to={vers}><span><strong>{titre}</strong>{sous && <span className="discret">{sous}</span>}</span>{bout && <span className="nb">{bout}</span>}</Link></li>
);
export const Depliable = ({ tete, ouvert, children }) => (
  <details className="depliable" open={ouvert}>
    <summary>{tete}<span className="chevron" aria-hidden="true" /></summary>
    {children}
  </details>
);
