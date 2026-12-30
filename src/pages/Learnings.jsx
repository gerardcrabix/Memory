// Zone 3 : appliquer les méthodes à des cas concrets.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import { confirmer } from '../composants/confirmer.js';
import { tailler } from '../moteur/eclair.js';
import { DOMAINES, domaineDe, lireLearnings, paires } from '../moteur/learnings.js';
import { DESSINS } from '../donnees/dessins.js';
import { estJuste, melanger, normaliser } from '../moteur/questions.js';
import { JEUX } from '../donnees/jeux.js';
import * as base from '../donnees/base.js';
import { chargeLe } from '../moteur/dates.js';

export default function Learnings() {
  const { learnings, resultats, agir } = useMemoire();
  const [msg, setMsg] = useState('');
  const importer = async (e) => {
    const F = [...e.target.files];
    e.target.value = '';
    setMsg('');
    try {
      const charge = Date.now();
      const L = (await Promise.all(F.map(async (f) => lireLearnings(await f.text())))).flat().map((l) => ({ ...l, charge }));
      if (L.length) await agir(() => base.regler('learnings', { ...learnings, ...Object.fromEntries(L.map((l) => [l.id, l])) }), `${L.length} learning${L.length > 1 ? 's' : ''} chargé${L.length > 1 ? 's' : ''}`);
    } catch (err) {
      setMsg(`Rien n'a été ajouté : ${err.message}.`);
    }
  };
  const score = (l) => {
    const r = resultats.filter((x) => x.test === `learning:${l.id}`).sort((a, b) => b.id.localeCompare(a.id))[0];
    return r ? `${r.juste} sur ${r.total}` : 'à découvrir';
  };
  // Le dernier chargement d’abord ; dans un même envoi, l’ordre du temps.
  const debut = (l) => Number(l.etapes[0].dates[0]?.annee ?? 9999);
  const L = Object.values(learnings).sort((a, b) => (b.charge ?? 0) - (a.charge ?? 0) || debut(a) - debut(b));
  return (
    <main className="page">
      <h1>Learnings</h1>
      <p>Les méthodes appliquées à des cas concrets : un palais de mémoire, une saynète par date.</p>
      {L.length > 0 ? (
        <div className="bandes">
          {DOMAINES.map((d) => {
            const D = L.filter((l) => domaineDe(l) === d.cle);
            return D.length > 0 && <Bande key={d.cle} theme={d} L={D} ouverte rendre={(l) => <Rangee key={l.id} vers={`/learnings/${l.id}`} titre={l.titre} sous={`${l.etapes.length} étapes · ${chargeLe(l.charge)}`} bout={score(l)} />} />;
          })}
        </div>
      ) : <p className="vide">Aucun learning chargé.</p>}
      <label className="bouton plein">Charger un learning (JSON)<input id="learning" type="file" multiple className="masque" accept=".json,application/json" onChange={importer} /></label>
      <p role="status" className="condition">{msg}</p>
      <Link to="/histoires">Mes histoires à moi</Link>
    </main>
  );
}

// « TANK (17) + TÉLÉ (15) » : le mot écrit dans le learning, sinon celui de la table.
function codes(d, table) {
  const ecrits = [...(d.mots ?? '').matchAll(/([^+()]+?)\s*\((\d\d)\)/g)];
  return paires(d.annee).map((p) => ({ nombre: p, mot: ecrits.find((m) => m[2] === p)?.[1].trim() ?? table.get(p)?.verso ?? '' }));
}

// Chaque paire de chiffres a toujours son dessin : votre image, sinon un dessin de secours.
function Dessin({ c, nombre, mot }) {
  const simple = (x) => normaliser(x ?? '');
  const choisie = c?.variantes?.find((v) => v.image && simple(v.mot) === simple(mot));
  // Jamais l’image d’un autre mot : elle induirait en erreur.
  const image = choisie?.image ?? (!c?.variantes?.length && simple(c?.verso) === simple(mot) ? c.image : null);
  return (
    <figure className="dessin">
      {image ? <img src={image} alt={mot} /> : <span role="img" aria-label={mot}>{DESSINS[mot.split(' ou ')[0]] ?? '❓'}</span>}
      <figcaption><strong>{nombre}</strong> {mot}</figcaption>
    </figure>
  );
}

export function Learning() {
  const { id } = useParams();
  const { learnings, perso, cartes, agir, auj } = useMemoire();
  const [mode, setMode] = useState('voir');
  const [questions, setQuestions] = useState([]);
  const [saisies, setSaisies] = useState([]);
  const l = learnings[id];
  if (!l) return <main className="page"><p>Ce learning n’est pas chargé.</p><Link className="retour" to="/learnings">Learnings</Link></main>;
  const table = new Map(tailler(JEUX.find((j) => j.id === 'table').cartes, perso, cartes).map((c) => [c.nombre, c]));
  const tester = () => {
    // D'abord le palais dans l'ordre, puis les dates mélangées.
    setQuestions([
      ...l.etapes.map((e, i) => ({ demande: `Lieu ${i + 1}, ${e.lieu} : qui ou quoi ?`, reponse: e.nom })),
      ...melanger(l.etapes.flatMap((e) => e.dates.map((d) => ({ demande: `${e.nom}, ${d.quand.toLowerCase()}`, reponse: d.annee, saynete: d.saynete })))),
    ]);
    setSaisies([]);
    setMode('test');
  };
  const bon = (q, i) => estJuste({ reponses: [q.reponse] }, saisies[i] ?? '');
  const bons = questions.filter(bon).length;
  const corriger = (e) => {
    e.preventDefault();
    setMode('resultat');
    agir(() => base.ecrire({ resultats: [{ id: base.nouvelId(), test: `learning:${id}`, date: auj, juste: bons, total: questions.length }] }));
  };
  const retirer = async () => {
    if (!(await confirmer(`Retirer « ${l.titre} » ?`, 'Retirer'))) return;
    const { [id]: _retire, ...reste } = learnings;
    agir(() => base.regler('learnings', reste), 'Learning retiré');
  };
  return (
    <main className="page epreuve">
      <div><Link className="retour" to="/learnings">Learnings</Link><h1>{l.titre}</h1></div>
      {mode === 'voir' && (
        <>
          {l.intro && <p>{l.intro}</p>}
          <button type="button" className="plein" onClick={tester}>Cacher et me tester</button>
          <ol className="palais">
            {l.etapes.map((e, i) => (
              <li key={e.nom} className="carte">
                <p className="discret">Lieu {i + 1} : {e.lieu}</p>
                <h2>{e.nom}</h2>
                {e.image && <p>{e.image}</p>}
                {e.dates.map((d) => (
                  <section key={d.quand + d.annee} className="date">
                    <p><strong>{d.quand} : {d.annee}</strong></p>
                    <div className="deux">{codes(d, table).map((x, k) => <Dessin key={k} c={table.get(x.nombre)} {...x} />)}</div>
                    <p>{d.saynete}</p>
                  </section>
                ))}
              </li>
            ))}
          </ol>
          <button type="button" className="danger" onClick={retirer}>Retirer ce learning</button>
        </>
      )}
      {mode === 'test' && (
        <form className="formulaire" onSubmit={corriger}>
          <p>Refaites le trajet dans votre tête.</p>
          {questions.map((q, i) => <label key={q.demande}>{q.demande}<input value={saisies[i] ?? ''} autoComplete="off" inputMode={/^\d+$/.test(q.reponse) ? 'numeric' : undefined} onChange={(e) => setSaisies(Object.assign([...saisies], { [i]: e.target.value }))} /></label>)}
          <button className="plein">Corriger</button>
        </form>
      )}
      {mode === 'resultat' && (
        <>
          <p className="score" role="status">{bons} sur {questions.length}</p>
          <ul className="liste simple">{questions.map((q, i) => <li key={q.demande}><strong className={bon(q, i) ? 'bon' : 'mauvais'}>{q.demande} : {q.reponse}</strong>{!bon(q, i) && <><p>Vous avez répondu : {saisies[i] || 'rien'}</p>{q.saynete && <p>{q.saynete}</p>}</>}</li>)}</ul>
          <div className="actions"><button type="button" className="plein" onClick={tester}>Recommencer</button><button type="button" onClick={() => setMode('voir')}>Revoir les saynètes</button></div>
        </>
      )}
    </main>
  );
}
