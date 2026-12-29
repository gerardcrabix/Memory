import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import Bibliotheque from '../composants/Bibliotheque.jsx';

export default function Theorie() {
  const { lues, lecons, groupes } = useMemoire();
  const n = lecons.filter((l) => lues[l.id]).length;
  return (
    <main className="page bandeaux">
      <h1>Théorie</h1>
      <p className="compte"><span><b>{n}</b> leçon{n > 1 ? 's' : ''} lue{n > 1 ? 's' : ''} sur {lecons.length}</span></p>
      <div className="bandes">
        <Bibliotheque />
        {groupes.map((g) => <Bande key={g.cle} theme={g} L={lecons.filter((l) => l.groupe === g.cle)} ouverte={g.id !== 'livre'} rendre={(l) => <Rangee key={l.id} vers={`/theorie/${l.id}`} titre={l.titre} bout={lues[l.id] ? 'lue' : ''} />} />)}
      </div>
    </main>
  );
}
