// Zone 4 : charger ses propres questions, et retrouver celles déjà chargées.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Rangee } from './Bande.jsx';
import { lireCartes } from '../moteur/lots.js';
import * as base from '../donnees/base.js';
import { chargeLe, heureDe } from '../moteur/dates.js';

export default function ImportQuestions() {
  const { paquets, cartes, agir } = useMemoire();
  const aller = useNavigate();
  const [msg, setMsg] = useState('');
  const importer = async (e) => {
    const [fichier] = e.target.files;
    e.target.value = '';
    if (!fichier) return;
    setMsg('');
    try {
      const lot = lireCartes(await fichier.text());
      let id;
      if (await agir(async () => { id = await base.ajouterCartes(lot, null, 'gardee'); }, `${lot.cartes.length} questions chargées`)) aller(`/documents/${id}`);
    } catch (err) {
      setMsg(`Rien n'a été ajouté : ${err.message}.`);
    }
  };
  return (
    <section className="savoir">
      <h2>Mes questions chargées</h2>
      {paquets.length > 0 && <ul className="liste">{[...paquets].sort((x, y) => heureDe(y.id) - heureDe(x.id)).map((p) => <Rangee key={p.id} vers={`/documents/${p.id}`} titre={p.titre} sous={chargeLe(heureDe(p.id))} bout={`${cartes.filter((c) => c.paquet === p.id).length}`} />)}</ul>}
      <label className="bouton plein">Charger des questions (JSON)<input id="questions" type="file" className="masque" accept=".json,application/json" onChange={importer} /></label>
      <p role="status" className="condition">{msg}</p>
      <Link to="/documents">Créer des questions depuis un PDF ou un EPUB</Link>
    </section>
  );
}
