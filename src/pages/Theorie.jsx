import { useState } from 'react';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import Bibliotheque from '../composants/Bibliotheque.jsx';
import { NOTIONS, notionDe } from '../moteur/notions.js';

export default function Theorie() {
  const { lues, lecons, groupes } = useMemoire();
  const [vue, setVue] = useState('methode');
  const livre = (l) => l.livre?.titre ?? 'L’app';
  const rangee = (l) => <Rangee key={l.id} vers={`/theorie/${l.id}`} titre={l.titre} bout={lues[l.id] ? 'lue' : ''} />;
  const n = lecons.filter((l) => lues[l.id]).length;
  return (
    <main className="page bandeaux">
      <h1>Théorie</h1>
      <p className="compte"><span><b>{n}</b> leçon{n > 1 ? 's' : ''} lue{n > 1 ? 's' : ''} sur {lecons.length}</span></p>
      <div className="actions">
        <button type="button" className={vue === 'methode' ? 'plein' : ''} aria-pressed={vue === 'methode'} onClick={() => setVue('methode')}>Par méthode</button>
        <button type="button" className={vue === 'livre' ? 'plein' : ''} aria-pressed={vue === 'livre'} onClick={() => setVue('livre')}>Par livre</button>
      </div>
      <div className="bandes">
        {vue === 'methode'
          ? NOTIONS.map((t) => {
            // D’abord les leçons de l’app (courtes), puis celles des livres.
            const L = lecons.filter((l) => notionDe(l) === t.cle).sort((a, b) => Boolean(a.livre) - Boolean(b.livre));
            return L.length > 0 && <Bande key={t.cle} theme={t} L={L} rendre={(l) => <Rangee key={l.id} vers={`/theorie/${l.id}`} titre={l.titre} bout={`${lues[l.id] ? 'lue · ' : ''}${livre(l)}`} />} />;
          })
          : groupes.map((g) => <Bande key={g.cle} theme={g} L={lecons.filter((l) => l.groupe === g.cle)} ouverte={g.id !== 'livre'} rendre={rangee} />)}
        <Bibliotheque />
      </div>
    </main>
  );
}
