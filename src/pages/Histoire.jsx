import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande } from '../composants/Bande.jsx';
import { confirmer } from '../composants/confirmer.js';
import Claude from '../composants/Claude.jsx';
import { Images } from '../composants/Dessin.jsx';
import { TONS, demandeHistoire, lireHistoire } from '../moteur/lots.js';
import { normaliser } from '../moteur/questions.js';
import * as base from '../donnees/base.js';

export default function Histoire() {
  const { id } = useParams();
  const { histoires } = useMemoire();
  const h = histoires.find((x) => x.id === id);
  if (!h) return <main className="page"><p>Cette histoire n’est pas sur cet appareil.</p><Link className="retour" to="/histoires">Histoires</Link></main>;
  return <Ouverte key={id} h={h} />;
}

function Ouverte({ h }) {
  const { agir, chiffres } = useMemoire();
  const aller = useNavigate();
  const complete = h.scenes.every((s) => s.texte);
  const [mode, setMode] = useState(complete ? 'lire' : 'ecrire');
  const [scenes, setScenes] = useState(h.scenes);
  const garder = async (S, titre) => {
    if (await agir(() => base.ecrire({ histoires: [{ ...h, titre: titre || h.titre, scenes: S }] }), 'Histoire enregistrée')) {
      setScenes(S);
      setMode(S.every((s) => s.texte) ? 'lire' : 'ecrire');
    }
  };
  const supprimer = async () => {
    if ((await confirmer(`Supprimer « ${h.titre} », sur tous vos appareils ?`, 'Supprimer')) && (await agir(() => base.ecrire({}, { histoires: [h.id] }), 'Histoire supprimée'))) aller('/histoires');
  };
  const donnees = h.scenes.map((s) => s.donnee);
  return (
    <main className="page bandeaux">
      <div><Link className="retour" to="/histoires">Histoires</Link><h1>{h.titre}</h1><p className="discret">Ton {TONS[h.ton].nom.toLowerCase()} : {TONS[h.ton].aide}</p></div>
      {mode === 'lire' && (
        <>
          <ol className="scenes">{h.scenes.map((s, i) => <li key={i} className="carte"><p>{s.texte}</p><b>{i + 1}. {s.donnee}</b></li>)}</ol>
          <div className="actions"><button className="plein" onClick={() => setMode('tester')}>Cacher et me tester</button><button onClick={() => setMode('ecrire')}>Modifier</button></div>
        </>
      )}
      {mode === 'tester' && <Test h={h} fini={() => setMode('lire')} />}
      {mode === 'ecrire' && (
        <div className="bandes">
          <Bande theme={{ id: 'claude', nom: 'Demander à Claude', icone: 'bulle', aide: 'il propose toutes les scènes' }} ouverte={!complete}>
            <Claude demande={demandeHistoire(donnees, h.ton)} libelle="Utiliser cette histoire" direct="Inventer l’histoire" compter={(t) => `Claude écrit les scènes : ${t.split('"texte"').length - 1} sur ${donnees.length}.`} lire={async (t) => { const x = lireHistoire(t, donnees); await garder(x.scenes, x.titre); }}><p>Collez cette demande dans Claude.</p></Claude>
          </Bande>
          <Bande theme={{ id: 'ecrire', nom: 'Écrire moi-même', icone: 'perso', aide: 'souvent plus facile à retenir pour soi' }} ouverte={complete}>
            <form className="formulaire" onSubmit={(e) => { e.preventDefault(); garder(scenes.map((s) => ({ ...s, texte: s.texte.trim() }))); }}>
              {scenes.map((s, i) => <label key={i}>{i + 1}. {s.donnee}{/^[\d .]{1,12}$/.test(s.donnee) && <Images L={[...s.donnee.replace(/\D/g, '')].map((n) => chiffres[n])} />}<textarea value={s.texte} onChange={(e) => setScenes(scenes.map((x, k) => (k === i ? { ...x, texte: e.target.value } : x)))} /></label>)}
              <button className="plein">Enregistrer</button>
            </form>
          </Bande>
        </div>
      )}
      <button className="danger" onClick={supprimer}>Supprimer cette histoire</button>
    </main>
  );
}

function Test({ h, fini }) {
  const { agir } = useMemoire();
  const [R, setR] = useState(() => h.scenes.map(() => ''));
  const [vu, setVu] = useState(false);
  const ok = (i) => normaliser(R[i]) !== '' && normaliser(R[i]) === normaliser(h.scenes[i].donnee);
  const juste = R.filter((_, i) => ok(i)).length;
  const corriger = (e) => {
    e.preventDefault();
    setVu(true);
    agir(() => base.ecrire({ histoires: [{ ...h, dernier: { juste } }] }));
  };
  return (
    <form className="formulaire" onSubmit={corriger}>
      <p>Refaites le film dans votre tête, puis écrivez chaque donnée dans l’ordre.</p>
      {h.scenes.map((s, i) => (
        <div key={i}>
          <label htmlFor={`t-${i}`}>Donnée {i + 1}<input id={`t-${i}`} value={R[i]} readOnly={vu} autoComplete="off" autoCapitalize="off" onChange={(e) => setR(R.map((x, k) => (k === i ? e.target.value : x)))} /></label>
          {vu ? <p className={ok(i) ? 'bon' : 'mauvais'}>{ok(i) ? 'Juste' : `C’était : ${s.donnee}. ${s.texte}`}</p> : <details><summary>Revoir la scène<span className="chevron" aria-hidden="true" /></summary><p className="discret">{s.texte}</p></details>}
        </div>
      ))}
      {vu ? <div role="status"><p className="score">{juste} sur {h.scenes.length}</p><button type="button" className="plein" onClick={fini}>Terminer</button></div> : <button className="plein">Corriger</button>}
    </form>
  );
}
