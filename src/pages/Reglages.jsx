/* global __VERSION_BUILD__ */
import { useState } from 'react';
import { Bande } from '../composants/Bande.jsx';
import Bibliotheque from '../composants/Bibliotheque.jsx';
import { confirmer } from '../composants/confirmer.js';
import Synchro from '../composants/Synchro.jsx';
import { useMemoire } from '../Memoire.jsx';
import CHIFFRES from '../donnees/chiffres.json';
import { dateLongue, ecartJours } from '../moteur/dates.js';
import { remettre } from '../moteur/fichier.js';
import * as base from '../donnees/base.js';

const T = { sauvegarde: { id: 'sauvegarde', nom: 'Sauvegarde', icone: 'sauvegarde' }, images: { id: 'chiffres', nom: 'Mes images de chiffres', icone: 'chiffres' } };

export default function Reglages() {
  const { images, agir, auj, sauvegardeLe } = useMemoire();
  const [I, setI] = useState(images);
  const [msg, setMsg] = useState('');
  const sauver = async () => {
    const blob = new Blob([await base.exporter()], { type: 'application/json' });
    try {
      if (await remettre(blob, `cajac-memoire-${auj}.json`)) await agir(() => base.regler('sauvegardeLe', auj), 'Sauvegarde enregistrée');
    } catch (e) {
      setMsg(`La sauvegarde n'a pas pu être enregistrée : ${e.message}.`);
    }
  };
  const restaurer = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = base.lireSauvegarde(await f.text());
      if (!(await confirmer(`Remettre ${d.cartes.length} cartes et ${d.histoires.length} histoires ? Ce qui a changé depuis cette sauvegarde reprendra sa valeur d'alors.`, 'Remettre', false))) return;
      setMsg('');
      await agir(() => base.restaurer(d), 'Sauvegarde restaurée');
    } catch (err) {
      setMsg(`Rien n'a été modifié : ${err.message}.`);
    }
  };
  return (
    <main className="page bandeaux">
      <h1>Réglages</h1>
      <div className="bandes">
        <Synchro />
        <Bibliotheque />
        <Bande theme={T.sauvegarde} ouverte resume={sauvegardeLe ? `le ${dateLongue(sauvegardeLe)}` : 'jamais faite'}>
          <p>Un seul fichier JSON avec vos cartes, histoires, révisions et résultats. Gardez-le hors de l’app.</p>
          <p className={!sauvegardeLe || ecartJours(sauvegardeLe, auj) > 60 ? 'condition' : 'discret'}>{sauvegardeLe ? `Dernière sauvegarde : ${dateLongue(sauvegardeLe)}.` : 'Aucune sauvegarde pour le moment.'}</p>
          <div className="actions"><button className="plein" onClick={sauver}>Tout exporter (JSON)</button><label className="bouton" htmlFor="restaurer">Restaurer<input id="restaurer" className="masque" type="file" accept="application/json,.json" onChange={restaurer} /></label></div>
          <p role="status">{msg}</p>
        </Bande>
        <Bande theme={T.images} resume="remplacer bougie, cygne, trident…">
          <p>Une image que vous avez choisie revient plus vite. Laissez vide pour garder celle du cours.</p>
          <form className="formulaire" onSubmit={(e) => { e.preventDefault(); agir(() => base.regler('images', Object.fromEntries(Object.entries(I).map(([n, v]) => [n, v.trim()]).filter(([, v]) => v))), 'Images enregistrées'); }}>
            <div className="deux">{CHIFFRES.map((c) => <label key={c.n} htmlFor={`i-${c.n}`}>{c.n}<input id={`i-${c.n}`} value={I[c.n] ?? ''} maxLength={20} placeholder={c.nom} onChange={(e) => setI({ ...I, [c.n]: e.target.value })} /></label>)}</div>
            <button className="plein">Enregistrer</button>
          </form>
        </Bande>
      </div>
      <p className="discret">Version du {new Date(__VERSION_BUILD__).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}</p>
    </main>
  );
}
