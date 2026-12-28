import { Link } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import Ciel from '../composants/Ciel.jsx';
import { Bande, BandeLien, Rangee } from '../composants/Bande.jsx';
import { LECONS, nomDuTest } from '../donnees/cours.js';
import { dateCourte } from '../moteur/dates.js';

export default function Aujourdhui() {
  const { file, cartes, paquets, lues, resultats, revisions, auj, nuageEtat } = useMemoire();
  const faites = revisions.filter((r) => r.date === auj).length;
  const suivante = LECONS.find((l) => !lues[l.id]);
  const aValider = paquets.map((p) => [p, cartes.filter((c) => c.paquet === p.id && c.statut === 'a_valider').length]).filter(([, n]) => n);
  const derniers = [...resultats].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 3);
  const n = file.length;
  return (
    <>
      <Ciel />
      <main className="page bandeaux accueil">
        {nuageEtat.erreur && nuageEtat.erreur !== 'hors ligne' && <p className="condition" role="alert">Synchronisation impossible : {nuageEtat.erreur}. <Link to="/reglages">Réglages</Link></p>}
        <h1>{n === 0 ? (faites ? 'Tout est revu pour aujourd’hui' : 'Rien à revoir aujourd’hui') : n === 1 ? 'Une carte à revoir' : `${n} cartes à revoir`}</h1>
        {n > 0 ? <Link className="bouton plein" to="/revision">Commencer la révision</Link> : !cartes.length && <p className="vide">Les questions ratées en Formation et les cartes de vos documents arriveront ici, au bon moment.</p>}
        <div className="bandes">
          {suivante && <BandeLien theme={{ id: 'lecon', nom: suivante.titre, icone: 'livre' }} vers={`/theorie/${suivante.id}`} resume={Object.keys(lues).length ? 'votre prochaine leçon' : 'commencez par cette leçon'} />}
          {aValider.length > 0 && <Bande theme={{ id: 'valider', nom: 'Cartes à valider', icone: 'cartes' }} L={aValider} n={aValider.reduce((t, [, k]) => t + k, 0)} ouverte rendre={([p, k]) => <Rangee key={p.id} vers={`/documents/${p.id}`} titre={p.titre} bout={`${k} à valider`} />} />}
          {derniers.length > 0 && <Bande theme={{ id: 'resultats', nom: 'Derniers tests', icone: 'medaille' }} L={derniers} n={null} ouverte rendre={(r) => <Rangee key={r.id} vers={`/formation/${r.test}`} titre={nomDuTest(r.test)} sous={dateCourte(r.date)} bout={`${r.juste} sur ${r.total}`} />} />}
        </div>
      </main>
    </>
  );
}
