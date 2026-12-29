// Un exercice de méthode : encoder des données neuves, puis les restituer.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { METHODES, juste, niveau, partie } from '../moteur/methodes.js';
import { siennes } from '../moteur/eclair.js';
import * as base from '../donnees/base.js';

export default function Methode() {
  const { id } = useParams();
  const m = METHODES.find((x) => x.id === id);
  if (!m) return <main className="page"><p>Cet exercice n’existe pas.</p><Link className="retour" to="/formation">Questions</Link></main>;
  return <Exercice key={m.id} m={m} />;
}

function Exercice({ m }) {
  const { resultats, cartes, chiffres, agir, auj } = useMemoire();
  const test = `methode:${m.id}`;
  const dernier = resultats.filter((r) => r.test === test).sort((a, b) => b.id.localeCompare(a.id))[0];
  const [choix, setChoix] = useState(null);
  const [jeu, setJeu] = useState(null);
  const [phase, setPhase] = useState('depart');
  const [scene, setScene] = useState('');
  const [saisies, setSaisies] = useState([]);
  const [mots, setMots] = useState(false);
  const [debut, setDebut] = useState(0);
  const [duree, setDuree] = useState(0);
  const n = choix ?? niveau(m, dernier);
  const miens = siennes(cartes);
  const chiffresUtiles = m.id === 'nombres' || m.id === 'dates';
  const commencer = () => {
    setJeu(partie(m, n, [...new Set(miens.map((c) => c.valeur))]));
    setScene('');
    setSaisies([]);
    setMots(false);
    setDebut(Date.now());
    setPhase('encoder');
  };
  const cacher = () => {
    setDuree(Math.round((Date.now() - debut) / 1000));
    setPhase('rappeler');
  };
  const corriger = async (e) => {
    e.preventDefault();
    const bons = jeu.questions.filter((l, i) => juste(l, saisies[i] ?? '')).length;
    setPhase('resultat');
    await agir(() => base.ecrire({ resultats: [{ id: base.nouvelId(), test, date: auj, juste: bons, total: jeu.questions.length }] }));
    setChoix(null);
  };
  const paires = (p) => miens.filter((c) => c.valeur === p);
  const bons = jeu ? jeu.questions.filter((l, i) => juste(l, saisies[i] ?? '')).length : 0;
  return (
    <main className="page epreuve">
      <div><Link className="retour" to="/formation">Questions</Link><h1>{m.nom}</h1></div>
      {phase === 'depart' && (
        <>
          <ol className="pas-a-pas">{m.etapes.map((x) => <li key={x}>{x}</li>)}</ol>
          <label className="champ">Difficulté<select value={n} onChange={(e) => setChoix(Number(e.target.value))}>{Array.from({ length: m.max - m.debut + 1 }, (_, i) => m.debut + i).map((v) => <option key={v} value={v}>{v} {m.unite}</option>)}</select></label>
          {chiffresUtiles && !miens.length && <p className="condition">Importez d’abord votre major system dans <Link to="/jeux/table">La table de 00 à 99</Link> pour vous entraîner avec vos mots.</p>}
          <button type="button" className="plein" onClick={commencer}>Commencer</button>
          {dernier && <p className="discret">Dernière fois : {dernier.juste} sur {dernier.total}. Sans faute, la difficulté monte d’un cran.</p>}
          <Link to={`/theorie/${m.lecon}`}>Relire la leçon</Link>
        </>
      )}
      {phase === 'encoder' && (
        <>
          <p>Fabriquez vos images. Prenez le temps qu’il faut.</p>
          {m.id === 'nombres' ? <p className="nombre-long">{jeu.lignes.map((l) => l.montre).join(' ')}</p>
            : <ul className="liste simple">{jeu.lignes.map((l, i) => <li key={l.montre} className="encoder"><strong>{l.montre}</strong>{m.id === 'crochets' && <span className="discret"> crochet : {chiffres[i + 1]?.nom}</span>}</li>)}</ul>}
          {chiffresUtiles && miens.length > 0 && (mots
            ? <ul className="liste simple">{jeu.lignes.flatMap((l) => (l.siecle ? [l.siecle, l.paire] : [l.paire])).map((p, i) => <li key={`${p}-${i}`}><strong>{p} : {paires(p).map((c) => c.mot).join(' ou ') || 'pas dans votre système'}</strong><div className="deux">{paires(p).map((c) => <img key={c.id} className="vignette" src={c.image} alt={c.mot} />)}</div></li>)}</ul>
            : <button type="button" onClick={() => setMots(true)}>Je cale : voir mes mots</button>)}
          <label className="champ">Ma scène, facultatif<textarea value={scene} onChange={(e) => setScene(e.target.value)} placeholder="Deux ou trois mots par image suffisent" /></label>
          <button type="button" className="plein" onClick={cacher}>Cacher et me tester</button>
        </>
      )}
      {phase === 'rappeler' && (
        <form className="formulaire" onSubmit={corriger}>
          {jeu.questions.map((l, i) => <label key={l.demande}>{l.demande}<input value={saisies[i] ?? ''} inputMode={/^\d+$/.test(l.reponse) ? 'numeric' : undefined} autoComplete="off" autoCapitalize="off" onChange={(e) => setSaisies(Object.assign([...saisies], { [i]: e.target.value }))} /></label>)}
          <button className="plein">Corriger</button>
        </form>
      )}
      {phase === 'resultat' && (
        <>
          <div className="carte memoriser" role="status">
            <p className="score">{bons} sur {jeu.questions.length}</p>
            <p>Encodé en {duree} secondes. {bons === jeu.questions.length ? 'Sans faute : un cran de plus la prochaine fois.' : 'Pour chaque erreur, grossissez l’image ou faites-la bouger.'}</p>
          </div>
          <ul className="liste simple">{jeu.questions.map((l, i) => <li key={l.demande}><strong className={juste(l, saisies[i] ?? '') ? 'bon' : 'mauvais'}>{l.demande} : {l.reponse}</strong>{!juste(l, saisies[i] ?? '') && <p>Vous avez répondu : {saisies[i] || 'rien'}</p>}</li>)}</ul>
          {scene && <p className="discret texte">Votre scène : {scene}</p>}
          <div className="actions"><button type="button" className="plein" onClick={commencer}>Nouvelle série</button><button type="button" onClick={() => setPhase('depart')}>Terminer</button></div>
        </>
      )}
    </main>
  );
}
