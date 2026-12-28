import { useMemoire } from '../Memoire.jsx';
import { Bande, BandeLien, Rangee } from '../composants/Bande.jsx';
import { GROUPES, LECONS } from '../donnees/cours.js';
import { EXAMEN } from '../moteur/questions.js';

export default function Formation() {
  const { resultats } = useMemoire();
  const dernier = (t) => {
    const r = resultats.filter((x) => x.test === t).sort((a, b) => b.id.localeCompare(a.id))[0];
    return r && `${r.juste} sur ${r.total}`;
  };
  return (
    <main className="page bandeaux">
      <h1>Formation</h1>
      <p>Des tests indépendants des leçons, avec d’autres exemples que ceux du cours. Une question ratée revient dans vos révisions.</p>
      <div className="bandes">
        <BandeLien theme={{ id: 'melange', nom: 'Test mélangé', icone: 'melange', aide: '10 questions, plusieurs leçons' }} vers="/formation/melange" n={dernier('melange')} />
        <BandeLien theme={{ id: 'examen', nom: 'Examen', icone: 'medaille', aide: `${EXAMEN.nombre} questions, ${EXAMEN.seuil} justes pour réussir` }} vers="/formation/examen" n={dernier('examen')} />
        {GROUPES.map((g) => <Bande key={g.id} theme={g} L={LECONS.filter((l) => l.groupe === g.id)} ouverte rendre={(l) => <Rangee key={l.id} vers={`/formation/${l.id}`} titre={l.titre} bout={dernier(l.id) ?? 'pas encore fait'} />} />)}
      </div>
    </main>
  );
}
