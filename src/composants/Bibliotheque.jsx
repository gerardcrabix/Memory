// Fiches des livres : préparées par Claude hors de l'app, importées ici en JSON.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande } from './Bande.jsx';
import { confirmer } from './confirmer.js';
import { estJeuDeCartes, lireCartes, lireFiches } from '../moteur/lots.js';
import * as base from '../donnees/base.js';
import * as nuage from '../donnees/nuage.js';
import { chargeLe } from '../moteur/dates.js';

const THEME = { id: 'biblio', nom: 'Fiches des livres', icone: 'livre' };

export default function Bibliotheque() {
  const { fiches, livres, admin, agir, nuageEtat } = useMemoire();
  const aller = useNavigate();
  const [msg, setMsg] = useState('');
  const peut = !nuageEtat.connecte || admin;
  const importer = async (e) => {
    const F = [...e.target.files];
    e.target.value = '';
    setMsg('');
    try {
      const seul = F.length === 1 ? await F[0].text() : '';
      if (estJeuDeCartes(seul)) {
        const lot = lireCartes(seul);
        let id;
        if (await agir(async () => { id = await base.ajouterCartes(lot); }, `${lot.cartes.length} cartes à valider`)) aller(`/documents/${id}`);
        return;
      }
      // Tous les fichiers sont contrôlés avant le premier envoi.
      const L = [];
      for (const f of F) {
        try {
          L.push(...lireFiches(await f.text()));
        } catch (err) {
          throw new Error(`${f.name}, ${err.message}`, { cause: err });
        }
      }
      if (new Set(L.map((f) => f.id)).size < L.length) throw new Error('la même fiche est dans deux fichiers');
      const charge = Date.now();
      if (L.length) await agir(() => nuage.publierFiches(L.map((f) => ({ ...f, charge }))), `${L.length} fiche${L.length > 1 ? 's' : ''} ajoutée${L.length > 1 ? 's' : ''}`);
    } catch (err) {
      setMsg(`Rien n'a été ajouté : ${err.message}.`);
    }
  };
  const retirer = async (l) => {
    const L = fiches.filter((f) => f.livre.id === l.id);
    if (await confirmer(`Retirer « ${l.titre} » et ses ${L.length} fiches${nuageEtat.connecte ? ', pour tous les membres' : ''} ?`, 'Retirer le livre')) agir(() => nuage.publierFiches(L, true), 'Livre retiré');
  };
  const chargement = (l) => Math.max(0, ...fiches.filter((f) => f.livre.id === l.id).map((f) => f.charge ?? 0));
  if (!peut && !livres.length) return null;
  return (
    <Bande theme={THEME} ouverte={peut} n={fiches.length || null} resume={peut ? 'importer un lot JSON' : ''}>
      {livres.length > 0 && <ul className="livres">{[...livres].sort((a, b) => chargement(b) - chargement(a)).map((l) => <li key={l.id}><span><strong>{l.titre}</strong><span className="discret">{l.auteur}, {fiches.filter((f) => f.livre.id === l.id).length} fiches · {chargeLe(chargement(l))}</span></span>{peut && <button className="danger" onClick={() => retirer(l)} aria-label={`Retirer ${l.titre}`}>Retirer</button>}</li>)}</ul>}
      {peut && (
        <>
          <p>Claude prépare les fiches à partir de vos PDF et EPUB. Leurs leçons arrivent dans Théorie, leurs questions dans Questions{nuageEtat.connecte ? ', pour tous les membres' : ''}. Pour ouvrir vous-même un PDF ou un EPUB, passez par <Link to="/documents">Documents</Link>.</p>
          {!nuageEtat.connecte && <p className="discret">Sans compte connecté, les fiches importées restent sur cet appareil.</p>}
          <label className="bouton plein" htmlFor="fiches">Importer des fiches (JSON)<input id="fiches" className="masque" type="file" multiple accept="application/json,.json" onChange={importer} /></label>
          <p role="status" className="condition">{msg}</p>
        </>
      )}
    </Bande>
  );
}
