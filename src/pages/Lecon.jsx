import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Dessin } from '../composants/Dessin.jsx';
import { OUTILS, TITRES } from '../composants/Outils.jsx';
import * as base from '../donnees/base.js';

export default function Lecon() {
  const { id } = useParams();
  const { lues, agir, auj, lecons, leconDe } = useMemoire();
  const l = leconDe(id);
  const suivante = l && lecons[lecons.indexOf(l) + 1];
  useEffect(() => {
    if (l) document.title = `${l.titre}, CAJAC-Mémoire`;
    return () => { document.title = 'CAJAC-Mémoire'; };
  }, [l]);
  if (!l) return <main className="page"><p>Cette leçon n’existe pas.</p><Link className="retour" to="/theorie">Théorie</Link></main>;
  const Outil = OUTILS[l.outil];
  return (
    <main className="page lecon" key={id}>
      <div><Link className="retour" to="/theorie">Théorie</Link><h1>{l.titre}</h1></div>
      {l.livre && <p className="discret">D’après {l.livre.auteur}, {l.livre.titre}{l.livre.annee && ` (${l.livre.annee})`}</p>}
      <p className="chapeau">{l.principe}</p>
      {l.table && <ol className="table">{l.table.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}</ol>}
      {l.etapes?.length > 0 && <section><h2>La méthode</h2><ol className="pas-a-pas">{l.etapes.map((x) => <li key={x}><span>{x}</span></li>)}</ol></section>}
      {l.trajet && <section><h2>Le trajet de l’exemple</h2><ol className="trajet">{l.trajet.map((x) => <li key={x}>{x}</li>)}</ol></section>}
      {(l.exemples ?? (l.exemple ? [l.exemple] : [])).map((e) => (
        <section key={e.titre}>
          <h2>Exemple : {e.titre}</h2>
          <ul className="liste">{e.items.map((x) => <li key={x.t} className="ligne"><Dessin d={x.d} /><span><strong>{x.t}</strong><span>{x.s}</span></span></li>)}</ul>
          {e.note && <p className="discret">{e.note}</p>}
        </section>
      ))}
      {Outil && <section><h2>{TITRES[l.outil]}</h2><Outil /></section>}
      {l.sections && <section><h2>{l.titreSections}</h2><ul className="liste simple">{l.sections.map((x) => <li key={x.t}><strong>{x.t}</strong><p>{x.s}</p>{x.n && <p className="discret">{x.n}</p>}</li>)}</ul></section>}
      {l.piege && <section className="carte piege"><h2>Le piège</h2><p>{l.piege}</p></section>}
      {l.passages && <section><h2>Dans le livre</h2><ul className="liste simple">{l.passages.map((p, i) => <li key={i}><strong>{p.page}</strong><p>{p.resume}</p>{p.citation && <p className="discret">« {p.citation} »</p>}</li>)}</ul></section>}
      {l.sources && <p className="discret">Source : {l.sources.join(' ; ')}.</p>}
      <div className="actions">
        {lues[id] ? <button onClick={() => { const { [id]: _x, ...r } = lues; agir(() => base.regler('lues', r)); }}>Marquer non lue</button> : <button className="plein" onClick={() => agir(() => base.regler('lues', { ...lues, [id]: auj }), 'Leçon lue')}>J’ai lu cette leçon</button>}
        {suivante && <Link className="bouton" to={`/theorie/${suivante.id}`}>Leçon suivante</Link>}
      </div>
    </main>
  );
}
