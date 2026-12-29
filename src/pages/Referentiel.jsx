// Zone 2 : le code des chiffres, les mots de la personne complétés par ceux de l'app.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Rangee } from '../composants/Bande.jsx';
import ImportSysteme from '../composants/ImportSysteme.jsx';
import { useMemoire } from '../Memoire.jsx';
import { siennes, tailler } from '../moteur/eclair.js';
import { chargeLe, heureDe } from '../moteur/dates.js';
import { JEUX } from '../donnees/jeux.js';

const PAQUETS = ['00 à 19', '20 à 39', '40 à 59', '60 à 79', '80 à 99'];

export default function Referentiel() {
  const { perso, cartes, paquets } = useMemoire();
  // Les jeux d’images chargés, le plus récent d’abord.
  const chargements = paquets.map((p) => ({ ...p, n: siennes(cartes.filter((c) => c.paquet === p.id)).length })).filter((p) => p.n).sort((a, b) => heureDe(b.id) - heureDe(a.id));
  const [paquet, setPaquet] = useState(0);
  const table = tailler(JEUX.find((j) => j.id === 'table').cartes, perso, cartes);
  const miens = table.filter((c) => !c.propose).length;
  return (
    <main className="page">
      <h1>Référentiel</h1>
      <p>{miens ? `${miens} nombres avec vos mots, ${100 - miens} complétés par des mots proposés.` : 'Aucun mot à vous pour l’instant : les 100 mots ci-dessous sont des propositions.'}</p>
      <div className="actions"><ImportSysteme /><Link className="bouton" to="/jeux/table">Apprendre et jouer</Link><Link className="bouton" to="/jeux/sons">Les sons des chiffres</Link></div>
      {chargements.length > 0 && <ul className="liste">{chargements.map((p) => <Rangee key={p.id} vers={`/documents/${p.id}`} titre={p.titre} sous={chargeLe(heureDe(p.id))} bout={`${p.n} images`} />)}</ul>}
      <label className="champ">Nombres<select value={paquet} onChange={(e) => setPaquet(Number(e.target.value))}>{PAQUETS.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
      <ul className="referentiel">
        {table.slice(paquet * 20, paquet * 20 + 20).map((c) => (
          <li key={c.id}>
            <b>{c.nombre}</b>
            {c.image && <img src={c.image} alt="" />}
            <strong>{c.verso}</strong>
            {c.propose && <small>proposé</small>}
          </li>
        ))}
      </ul>
    </main>
  );
}
