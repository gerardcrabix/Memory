import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import Question from '../composants/Question.jsx';
import { EXAMEN, bonneReponse, composer, melanger, poser } from '../moteur/questions.js';

// « Se tester » sur les cartes gardées d'un document : dix au hasard, ou toutes.
export function EpreuveDocument() {
  const { id, combien } = useParams();
  const { paquets, cartes } = useMemoire();
  const [tour, setTour] = useState(0);
  const p = paquets.find((x) => x.id === id);
  const L = cartes.filter((c) => c.paquet === id && c.statut === 'gardee');
  if (!p || !L.length) return <main className="page"><p>Ce document n’a pas de carte à tester.</p><Link className="retour" to="/documents">Documents</Link></main>;
  const tirer = () => melanger(L).slice(0, combien === 'tout' ? L.length : 10).map((c) => poser(c, L));
  return <Deroule key={tour} test={`doc:${id}`} tirer={tirer} nom={p.titre} retour={[`/documents/${id}`, p.titre]} refaire={() => setTour(tour + 1)} />;
}

export default function Epreuve() {
  const { test } = useParams();
  const { banque, livres } = useMemoire();
  const [tour, setTour] = useState(0);
  if (test !== 'melange' && test !== 'examen' && !banque[test] && !livres.some((l) => `livre:${l.id}` === test)) return <main className="page"><p>Ce test n’existe pas.</p><Link className="retour" to="/formation">Questions</Link></main>;
  return <Deroule key={`${test}-${tour}`} test={test} refaire={() => setTour(tour + 1)} />;
}

function Deroule({ test, refaire, tirer, nom, retour = ['/formation', 'Questions'] }) {
  const { finirTest, banque, leconDeQuestion, nomDuTest } = useMemoire();
  const examen = test === 'examen';
  const [Q] = useState(() => (tirer ? tirer() : composer(test, banque)));
  const [R, setR] = useState([]);
  const q = Q[R.length];
  const avancer = (juste) => {
    const suite = [...R, { q, juste }];
    setR(suite);
    if (suite.length === Q.length) finirTest(test, suite);
  };
  const tete = <div><Link className="retour" to={retour[0]}>{retour[1]}</Link><h1>{nom ?? nomDuTest(test)}</h1></div>;
  if (q)
    return (
      <main className="page epreuve">
        {tete}
        <div className="avancement"><progress max={Q.length} value={R.length} aria-label="Avancement" />Question {R.length + 1} sur {Q.length}</div>
        <Question key={q.id} q={q} sujet={banque[test] ? '' : leconDeQuestion(q.id)?.titre} repondre={examen ? avancer : undefined} bouton={examen ? 'Valider' : 'Vérifier'} suite={(juste) => <button type="button" className="plein" onClick={() => avancer(juste)}>{R.length + 1 < Q.length ? 'Question suivante' : 'Voir le résultat'}</button>} />
      </main>
    );
  const juste = R.filter((r) => r.juste).length;
  const rates = R.filter((r) => !r.juste);
  return (
    <main className="page epreuve">
      {tete}
      <div className="carte memoriser" role="status">
        <p className="score">{juste} sur {Q.length}</p>
        <p>{examen ? (juste >= EXAMEN.seuil ? `Examen réussi : il fallait ${EXAMEN.seuil}.` : `Examen à repasser : il faut ${EXAMEN.seuil} bonnes réponses.`) : rates.length ? 'Les questions ratées reviendront dans vos révisions.' : 'Sans faute. Refaites-le dans quelques jours.'}</p>
      </div>
      {rates.length > 0 && <section><h2>À revoir</h2><ul className="liste simple">{rates.map(({ q: x }) => { const l = leconDeQuestion(x.id); return <li key={x.id}>{x.image && <img className="vignette" src={x.image} alt="" />}<strong>{x.question}</strong><p>{bonneReponse(x)}. {x.explication}</p>{l && <Link to={`/theorie/${l.id}`}>{l.titre}</Link>}</li>; })}</ul></section>}
      <div className="actions"><button className="plein" onClick={refaire}>Refaire</button><Link className="bouton" to={retour[0]}>{nom ? 'Retour au document' : 'Tous les tests'}</Link></div>
    </main>
  );
}
