// Charger son major system : un lot JSON d'images de nombres.
import { useMemoire } from '../Memoire.jsx';
import { siennes } from '../moteur/eclair.js';
import { lireCartes } from '../moteur/lots.js';
import * as base from '../donnees/base.js';

export default function ImportSysteme() {
  const { agir } = useMemoire();
  const importer = async (e) => {
    const [fichier] = e.target.files;
    e.target.value = '';
    if (!fichier) return;
    await agir(async () => {
      const lot = lireCartes(await fichier.text());
      if (!siennes(lot.cartes).length) throw new Error('ce fichier ne contient aucune image de nombre à deux chiffres');
      await base.ajouterCartes(lot, null, 'gardee');
    }, 'Votre major system est chargé');
  };
  return <label className="bouton plein">Charger mon major system (JSON)<input id="systeme" type="file" className="masque" accept=".json,application/json" onChange={importer} /></label>;
}
