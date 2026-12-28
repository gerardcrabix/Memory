import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import { GROUPES, LECONS } from '../donnees/cours.js';

export default function Theorie() {
  const { lues } = useMemoire();
  const n = LECONS.filter((l) => lues[l.id]).length;
  return (
    <main className="page bandeaux">
      <h1>Théorie</h1>
      <p className="compte"><span><b>{n}</b> leçon{n > 1 ? 's' : ''} lue{n > 1 ? 's' : ''} sur {LECONS.length}</span></p>
      <div className="bandes">
        {GROUPES.map((g) => <Bande key={g.id} theme={g} L={LECONS.filter((l) => l.groupe === g.id)} ouverte rendre={(l) => <Rangee key={l.id} vers={`/theorie/${l.id}`} titre={l.titre} bout={lues[l.id] ? 'lue' : ''} />} />)}
      </div>
    </main>
  );
}
