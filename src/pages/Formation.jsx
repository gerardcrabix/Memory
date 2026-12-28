import { useMemoire } from '../Memoire.jsx';
import { Bande, BandeLien, Rangee } from '../composants/Bande.jsx';
import { EXAMEN } from '../moteur/questions.js';
import { JEUX } from '../donnees/jeux.js';

export default function Formation() {
  const { resultats, lecons, groupes } = useMemoire();
  const dernier = (t) => {
    const r = resultats.filter((x) => x.test === t).sort((a, b) => b.id.localeCompare(a.id))[0];
    return r && `${r.juste} sur ${r.total}`;
  };
  return (
    <main className="page bandeaux">
      <h1>Formation</h1>
      <div className="bandes">
        <Bande theme={{ id: 'jeux', nom: 'Jeux de cartes éclair', icone: 'cartes', aide: 'des histoires, puis quatre choix contre la montre' }} L={JEUX} ouverte rendre={(j) => <Rangee key={j.id} vers={`/jeux/${j.id}`} titre={j.nom} sous={j.aide} bout={dernier(`jeu:${j.id}`)} />} />
      </div>
      <p>Des tests indépendants des leçons, avec d’autres exemples que ceux du cours. Une question ratée revient dans vos révisions.</p>
      <div className="bandes">
        <BandeLien theme={{ id: 'melange', nom: 'Test mélangé', icone: 'melange', aide: '10 questions, plusieurs leçons' }} vers="/formation/melange" n={dernier('melange')} />
        <BandeLien theme={{ id: 'examen', nom: 'Examen', icone: 'medaille', aide: `${EXAMEN.nombre} questions, ${EXAMEN.seuil} justes pour réussir` }} vers="/formation/examen" n={dernier('examen')} />
        {groupes.map((g) => <Bande key={g.cle} theme={g} L={[...(g.id === 'livre' ? [{ id: g.cle, titre: 'Tout le livre, 10 questions' }] : []), ...lecons.filter((l) => l.groupe === g.cle)]} n={null} ouverte={g.id !== 'livre'} rendre={(l) => <Rangee key={l.id} vers={`/formation/${l.id}`} titre={l.titre} bout={dernier(l.id) ?? 'pas encore fait'} />} />)}
      </div>
    </main>
  );
}
