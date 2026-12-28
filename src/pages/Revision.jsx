import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import Question from '../composants/Question.jsx';
import { poser } from '../moteur/questions.js';
import { joursAvant } from '../moteur/revision.js';

const jours = (n) => (n === 1 ? 'demain' : `dans ${n} jours`);

export default function Revision() {
  const { file, etatDe, noterCarte, leconDeQuestion, paquets, cartes } = useMemoire();
  // La file est figée à l'ouverture ; une carte ratée repasse à la fin, sans
  // être notée une seconde fois.
  const [L, setL] = useState(() => file.map((q) => ({ q: poser(q, cartes) })));
  const [i, setI] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const c = L[i];
  const passer = async (note) => {
    if (envoi) return;
    setEnvoi(true);
    const ok = c.rappel || (await noterCarte(c.q.id, note));
    setEnvoi(false);
    if (!ok) return;
    if (note === 'rate') setL([...L, { q: c.q, rappel: true }]);
    setI(i + 1);
  };
  if (!c)
    return (
      <main className="page">
        <h1>{L.length ? 'Révision terminée' : 'Rien à revoir aujourd’hui'}</h1>
        {L.length > 0 && <p>{L.filter((x) => !x.rappel).length} carte{L.filter((x) => !x.rappel).length > 1 ? 's' : ''} revue{L.filter((x) => !x.rappel).length > 1 ? 's' : ''}. Chacune reviendra à sa date.</p>}
        <Link className="bouton plein" to="/">Retour à l’accueil</Link>
      </main>
    );
  const e = etatDe(c.q.id);
  return (
    <main className="page epreuve">
      <div><Link className="retour" to="/">Arrêter</Link><h1>Révision</h1></div>
      <div className="avancement"><progress max={L.length} value={i} aria-label="Avancement" />{c.rappel ? 'Encore une fois' : `Carte ${i + 1} sur ${L.length}`}</div>
      <Question key={i} q={c.q} sujet={leconDeQuestion(c.q.id)?.titre ?? paquets.find((p) => p.id === c.q.paquet)?.titre ?? (c.q.id.startsWith('j-') ? 'Jeu de cartes' : '')} suite={(juste, corriger) =>
        juste ? (c.rappel ? <button type="button" className="plein" onClick={() => passer('bien')}>Continuer</button> : (
          <div className="notes" role="group" aria-label="Était-ce facile ?">{[['difficile', 'Difficile'], ['bien', 'Bien'], ['facile', 'Facile']].map(([k, nom]) => <button type="button" key={k} disabled={envoi} className={k === 'bien' ? 'plein' : ''} onClick={() => passer(k)}><span>{nom}<small>{jours(joursAvant(e, k))}</small></span></button>)}</div>
        )) : (
          <div className="actions"><button type="button" className="plein" disabled={envoi} onClick={() => passer('rate')}>Continuer</button>{corriger && <button type="button" onClick={corriger}>Ma réponse était juste</button>}</div>
        )} />
    </main>
  );
}
