import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import Question from '../composants/Question.jsx';
import { EXAMEN, bonneReponse, composer } from '../moteur/questions.js';

export default function Epreuve() {
  const { test } = useParams();
  const { banque, livres } = useMemoire();
  const [tour, setTour] = useState(0);
  if (test !== 'melange' && test !== 'examen' && !banque[test] && !livres.some((l) => `livre:${l.id}` === test)) return <main className="page"><p>Ce test n’existe pas.</p><Link className="retour" to="/formation">Formation</Link></main>;
  return <Deroule key={`${test}-${tour}`} test={test} refaire={() => setTour(tour + 1)} />;
}

function Deroule({ test, refaire }) {
  const { finirTest, banque, leconDeQuestion, nomDuTest } = useMemoire();
  const examen = test === 'examen';
  const [Q] = useState(() => composer(test, banque));
  const [R, setR] = useState([]);
  const q = Q[R.length];
  const avancer = (juste) => {
    const suite = [...R, { q, juste }];
    setR(suite);
    if (suite.length === Q.length) finirTest(test, suite);
  };
  const tete = <div><Link className="retour" to="/formation">Formation</Link><h1>{nomDuTest(test)}</h1></div>;
  if (q)
    return (
      <main className="page epreuve">
        {tete}
        <div className="avancement"><progress max={Q.length} value={R.length} aria-label="Avancement" />Question {R.length + 1} sur {Q.length}</div>
        <Question key={q.id} q={q} sujet={banque[test] ? '' : leconDeQuestion(q.id).titre} repondre={examen ? avancer : undefined} bouton={examen ? 'Valider' : 'Vérifier'} suite={(juste) => <button type="button" className="plein" onClick={() => avancer(juste)}>{R.length + 1 < Q.length ? 'Question suivante' : 'Voir le résultat'}</button>} />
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
      {rates.length > 0 && <section><h2>À revoir</h2><ul className="liste simple">{rates.map(({ q: x }) => { const l = leconDeQuestion(x.id); return <li key={x.id}><strong>{x.question}</strong><p>{bonneReponse(x)}. {x.explication}</p><Link to={`/theorie/${l.id}`}>{l.titre}</Link></li>; })}</ul></section>}
      <div className="actions"><button className="plein" onClick={refaire}>Refaire</button><Link className="bouton" to="/formation">Tous les tests</Link></div>
    </main>
  );
}
