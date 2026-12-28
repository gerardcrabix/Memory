// Un jeu de cartes : apprendre chaque carte avec son histoire, puis répondre vite.
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { eclair, questionDeJeu, siennes, tailler } from '../moteur/eclair.js';
import { lireCartes } from '../moteur/lots.js';
import { melanger } from '../moteur/questions.js';
import { JEUX } from '../donnees/jeux.js';
import * as base from '../donnees/base.js';

// La table s'apprend par paquets de 20 nombres.
const PAQUETS = ['00 à 19', '20 à 39', '40 à 59', '60 à 79', '80 à 99'];
const paquet = (c) => String(Math.floor(c.nombre / 20));

export default function Jeu() {
  const { id } = useParams();
  const { perso, cartes, resultats, agir } = useMemoire();
  const [exemple, setExemple] = useState(false);
  const jeu = JEUX.find((j) => j.id === id);
  const [tranche, setTranche] = useState(jeu?.id === 'table' ? '0' : 'tout');
  const [partie, setPartie] = useState(null);
  if (!jeu) return <main className="page"><p>Ce jeu n’existe pas.</p><Link className="retour" to="/formation">Formation</Link></main>;
  const toutes = tailler(jeu.cartes, perso, cartes);
  const table = jeu.id === 'table';
  const mienne = table && siennes(cartes).length > 0;
  const L = !table || tranche === 'tout' ? toutes : toutes.filter((c) => paquet(c) === tranche);
  const importer = async (e) => {
    const [fichier] = e.target.files;
    e.target.value = '';
    if (!fichier) return;
    await agir(async () => {
      const lot = lireCartes(await fichier.text());
      if (!siennes(lot.cartes).length) throw new Error('ce fichier ne contient aucune image de nombre à deux chiffres');
      await base.ajouterCartes(lot, null, 'gardee');
    }, 'Votre major system est dans la table');
  };
  const quitter = () => setPartie(null);
  const dernier = resultats.filter((r) => r.test === `jeu:${jeu.id}`).sort((a, b) => b.id.localeCompare(a.id))[0];
  return (
    <main className="page epreuve">
      <div>{partie ? <button type="button" className="retour lien" onClick={quitter}>{jeu.nom}</button> : <Link className="retour" to="/formation">Formation</Link>}<h1>{jeu.nom}</h1></div>
      {!partie && (
        <>
          {table && !mienne && (
            <div className="carte memoriser">
              <p><strong>Votre major system n’est pas encore sur cet appareil.</strong></p>
              <p>Choisissez votre fichier « Major_system_CMO_cartes.json ». La table ne contiendra alors que vos mots et vos images.</p>
              <label className="bouton plein">Importer mon major system<input type="file" className="masque" accept=".json,application/json" onChange={importer} /></label>
              {!exemple && <button type="button" onClick={() => setExemple(true)}>Voir la table d’exemple (pas la vôtre)</button>}
            </div>
          )}
          {mienne && <p>Votre major system : {toutes.length} nombres sur 100. Les nombres absents de votre document ne sont pas inventés.</p>}
          {(!table || mienne || exemple) && (
          <>
          {table && <label className="champ">Cartes<select value={tranche} onChange={(e) => setTranche(e.target.value)}>{PAQUETS.map((n, i) => { const k = toutes.filter((c) => paquet(c) === String(i)).length; return k > 0 && <option key={i} value={i}>{n} ({k} carte{k > 1 ? 's' : ''})</option>; })}<option value="tout">Toutes ({toutes.length})</option></select></label>}
          <div className="actions">
            <button type="button" className="plein" onClick={() => setPartie({ mode: 'voir', n: Date.now() })}>1. Apprendre les histoires</button>
            <button type="button" className="plein" onClick={() => setPartie({ mode: 'eclair', n: Date.now() })}>2. Jeu éclair</button>
          </div>
          </>
          )}
          {dernier && <p className="discret">Dernière partie : {dernier.juste} sur {dernier.total}.</p>}
          <p className="discret">Chaque histoire se remplace par la vôtre, dans « Apprendre ».</p>
          <Link to={`/theorie/${jeu.lecon}`}>Relire la méthode</Link>
        </>
      )}
      {partie?.mode === 'voir' && <Apprendre key={partie.n} jeu={jeu} cartes={L} finir={quitter} />}
      {partie?.mode === 'eclair' && <Eclair key={partie.n} jeu={{ ...jeu, cartes: toutes }} cartes={L} refaire={() => setPartie({ mode: 'eclair', n: Date.now() })} finir={quitter} />}
    </main>
  );
}

// Voir, se souvenir, retourner. Une carte manquée revient à la fin du paquet.
function Apprendre({ jeu, cartes, finir }) {
  const { perso, agir } = useMemoire();
  const [file, setFile] = useState(() => melanger(cartes.map((c) => c.id)));
  const [vue, setVue] = useState(false);
  const [saisie, setSaisie] = useState(null);
  const c = cartes.find((x) => x.id === file[0]);
  if (!c) return <div className="carte memoriser"><p>Paquet terminé. Passez au jeu éclair.</p><button type="button" className="plein" onClick={finir}>Continuer</button></div>;
  const suivante = (su) => {
    setVue(false);
    setSaisie(null);
    setFile(su ? file.slice(1) : [...file.slice(1), file[0]]);
  };
  const enregistrer = async (e, valeur) => {
    e?.preventDefault();
    const { [c.id]: _ancienne, ...reste } = perso;
    if (await agir(() => base.regler('perso', valeur ? { ...reste, [c.id]: valeur } : reste), valeur ? 'Carte modifiée' : 'Carte d’origine rétablie')) setSaisie(null);
  };
  return (
    <>
      <p className="discret">Encore {file.length} carte{file.length > 1 ? 's' : ''}.</p>
      <div className="carte eclair">
        <p className="enonce">{c.recto}</p>
        {jeu.question && <p className="discret">{jeu.question}</p>}
        {vue && !saisie && (
          <>
            <p className="donnees">{c.verso}</p>
            <div className={c.variantes?.length > 1 ? 'deux' : 'une'}>{(c.variantes ?? (c.image ? [c] : [])).map((v) => <img key={v.image} className="grande" src={v.image} alt={v.mot ?? ''} />)}</div>
            {c.sons && !c.image && <p className="discret">{c.sons}</p>}
            <p>{c.histoire}</p>
          </>
        )}
        {saisie && (
          <form className="formulaire" onSubmit={(e) => enregistrer(e, { verso: saisie.verso.trim() || c.verso, histoire: saisie.histoire.trim() || c.histoire })}>
            <label>Réponse<input value={saisie.verso} maxLength={80} onChange={(e) => setSaisie({ ...saisie, verso: e.target.value })} /></label>
            <label>Mon histoire<textarea value={saisie.histoire} maxLength={400} onChange={(e) => setSaisie({ ...saisie, histoire: e.target.value })} /></label>
            <div className="actions"><button className="plein">Enregistrer</button><button type="button" onClick={() => setSaisie(null)}>Annuler</button>{perso[c.id] && <button type="button" onClick={(e) => enregistrer(e, null)}>Revenir à l’origine</button>}</div>
          </form>
        )}
      </div>
      {!vue ? <button type="button" className="plein" onClick={() => setVue(true)}>Retourner la carte</button> : !saisie && (
        <div className="actions">
          <button type="button" className="plein" onClick={() => suivante(true)}>Je savais</button>
          <button type="button" onClick={() => suivante(false)}>À revoir</button>
          <button type="button" onClick={() => setSaisie({ verso: c.verso, histoire: c.histoire })}>Modifier</button>
        </div>
      )}
    </>
  );
}

function Eclair({ jeu, cartes, refaire, finir }) {
  const { finirTest } = useMemoire();
  // La table se joue paquet entier : 20 cartes au lieu de 10.
  const [Q] = useState(() => eclair(jeu, cartes, jeu.id === 'table' ? 20 : 10));
  const [R, setR] = useState([]);
  const [choisi, setChoisi] = useState(null);
  const [debut] = useState(() => Date.now());
  const [duree, setDuree] = useState(0);
  const attente = useRef(null);
  useEffect(() => () => clearTimeout(attente.current), []);
  const q = Q[R.length];
  const passer = (juste) => {
    const suite = [...R, { q: questionDeJeu(q.carte, jeu), carte: q.carte, juste }];
    setR(suite);
    setChoisi(null);
    if (suite.length === Q.length) {
      setDuree(Math.round((Date.now() - debut) / 1000));
      finirTest(`jeu:${jeu.id}`, suite);
    }
  };
  const toucher = (o) => {
    setChoisi(o);
    if (o.juste) attente.current = setTimeout(() => passer(true), 500);
  };
  if (!q) {
    const rates = R.filter((r) => !r.juste);
    return (
      <>
        <div className="carte memoriser" role="status">
          <p className="score">{R.length - rates.length} sur {R.length}</p>
          <p>{duree} secondes. {rates.length ? 'Les cartes ratées reviendront dans vos révisions.' : 'Sans faute.'}</p>
        </div>
        {rates.length > 0 && <ul className="liste simple">{rates.map(({ carte: c }) => <li key={c.id}><strong>{c.recto} : {c.verso}</strong><p>{c.histoire}</p></li>)}</ul>}
        <div className="actions"><button type="button" className="plein" onClick={refaire}>Rejouer</button><button type="button" onClick={finir}>Terminer</button></div>
      </>
    );
  }
  return (
    <>
      <div className="avancement"><progress max={Q.length} value={R.length} aria-label="Avancement" />{R.length + 1} sur {Q.length}</div>
      <div className="carte eclair">
        {q.consigne && <p className="discret">{q.consigne}</p>}
        {q.image && <img className="grande" src={q.image} alt="" />}
        <p className="enonce">{q.enonce}</p>
      </div>
      <div className="quatre">
        {q.choix.map((o) => <button type="button" key={o.texte} disabled={!!choisi} className={choisi ? (o.juste ? 'juste' : o === choisi ? 'faux' : '') : ''} onClick={() => toucher(o)}>{o.texte}</button>)}
      </div>
      {choisi && !choisi.juste && (
        <div className="correction" role="status">
          <p className="mauvais">{q.carte.recto} : {q.carte.verso}</p>
          <p>{q.carte.histoire}</p>
          <button type="button" className="plein" onClick={() => passer(false)}>Continuer</button>
        </div>
      )}
    </>
  );
}
