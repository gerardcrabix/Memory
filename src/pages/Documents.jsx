import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import Claude from '../composants/Claude.jsx';
import { demandeCartes, lireCartes } from '../moteur/lots.js';
import * as base from '../donnees/base.js';

const T = { paquets: { id: 'documents', nom: 'Mes documents', icone: 'livre' }, ajout: { id: 'ajout', nom: 'Ajouter un document', icone: 'sauvegarde', aide: 'PDF, EPUB ou texte, avec l’aide de Claude' } };

export default function Documents() {
  const { paquets, cartes, agir } = useMemoire();
  const aller = useNavigate();
  const [nombre, setNombre] = useState(20);
  const recevoir = async (texte) => {
    const lot = lireCartes(texte);
    const p = { id: base.nouvelId(), titre: lot.titre, auteur: lot.auteur };
    const L = lot.cartes.map((c) => ({ ...c, id: base.nouvelId(), paquet: p.id, statut: 'a_valider' }));
    if (await agir(() => base.ecrire({ paquets: [p], cartes: L }), `${L.length} cartes à valider`)) aller(`/documents/${p.id}`);
  };
  const sous = (p) => {
    const L = cartes.filter((c) => c.paquet === p.id);
    const v = L.filter((c) => c.statut === 'a_valider').length;
    return [v ? `${v} à valider` : '', `${L.length - v} en révision`].filter(Boolean).join(', ');
  };
  return (
    <main className="page bandeaux">
      <h1>Documents</h1>
      <p>Vos textes deviennent des questions. Chaque carte cite le passage d’où elle vient, et vous la validez avant de la réviser.</p>
      <div className="bandes">
        {paquets.length > 0 && <Bande theme={T.paquets} L={[...paquets].sort((a, b) => a.titre.localeCompare(b.titre))} ouverte rendre={(p) => <Rangee key={p.id} vers={`/documents/${p.id}`} titre={p.titre} sous={p.auteur} bout={sous(p)} />} />}
        <Bande theme={T.ajout} ouverte={!paquets.length}>
          <Claude demande={demandeCartes(nombre)} lire={recevoir} libelle="Ajouter les cartes">
            <p>Dans Claude, joignez votre document et collez la demande.</p>
            <label className="champ">Nombre de questions<select value={nombre} onChange={(e) => setNombre(Number(e.target.value))}>{[10, 20, 40].map((n) => <option key={n}>{n}</option>)}</select></label>
          </Claude>
        </Bande>
      </div>
    </main>
  );
}
