import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import { TONS, lireDonnees } from '../moteur/lots.js';
import * as base from '../donnees/base.js';

const T = { mes: { id: 'histoires', nom: 'Mes histoires', icone: 'bulle' }, ajout: { id: 'ajout', nom: 'Nouvelle histoire', icone: 'perso', aide: 'une liste, un code, des dates' } };

export default function Histoires() {
  const { histoires, borderline, agir } = useMemoire();
  const aller = useNavigate();
  const [titre, setTitre] = useState('');
  const [texte, setTexte] = useState('');
  const [ton, setTon] = useState('serieux');
  const [majeur, setMajeur] = useState(false);
  const donnees = lireDonnees(texte);
  const trop = donnees.length > 40;
  const bloque = ton === 'borderline' && !borderline && !majeur;
  const creer = async (e) => {
    e.preventDefault();
    const h = { id: base.nouvelId(), titre: titre.trim() || donnees.slice(0, 3).join(', '), ton, scenes: donnees.map((donnee) => ({ donnee, texte: '' })) };
    const ok = await agir(async () => {
      if (ton === 'borderline' && !borderline) await base.regler('borderline', true);
      await base.ecrire({ histoires: [h] });
    });
    if (ok) aller(`/histoires/${h.id}`);
  };
  const etat = (h) => {
    const n = h.scenes.filter((s) => s.texte).length;
    return n === h.scenes.length ? (h.dernier ? `${h.dernier.juste} sur ${h.scenes.length}` : 'à tester') : `${n} scène${n > 1 ? 's' : ''} sur ${h.scenes.length}`;
  };
  return (
    <main className="page bandeaux">
      <h1>Histoires</h1>
      <p>Une scène par donnée, dans l’ordre. Puis on cache les données et on se teste.</p>
      <div className="bandes">
        {histoires.length > 0 && <Bande theme={T.mes} L={[...histoires].sort((a, b) => b.id.localeCompare(a.id))} ouverte rendre={(h) => <Rangee key={h.id} vers={`/histoires/${h.id}`} titre={h.titre} sous={TONS[h.ton].nom} bout={etat(h)} />} />}
        <Bande theme={T.ajout} ouverte={!histoires.length}>
          <form className="formulaire" onSubmit={creer}>
            <label htmlFor="h-titre">Titre, facultatif<input id="h-titre" value={titre} maxLength={120} onChange={(e) => setTitre(e.target.value)} /></label>
            <label htmlFor="h-donnees">Données à retenir, une par ligne<textarea id="h-donnees" required value={texte} onChange={(e) => setTexte(e.target.value)} placeholder={'Mercure\nVénus\nTerre'} /></label>
            <fieldset><legend>Ton</legend><div className="choix-onglets">{Object.entries(TONS).map(([k, t]) => <button type="button" key={k} aria-pressed={ton === k} onClick={() => setTon(k)}><span>{t.nom}<small>{t.aide}</small></span></button>)}</div></fieldset>
            {ton === 'borderline' && !borderline && <label className="coche"><input type="checkbox" checked={majeur} onChange={(e) => setMajeur(e.target.checked)} /><span>J’ai 18 ans ou plus</span></label>}
            {trop && <p className="condition">40 données au plus par histoire.</p>}
            <button className="plein" disabled={!donnees.length || trop || bloque}>{donnees.length > 1 ? `Créer ${donnees.length} scènes` : 'Créer'}</button>
          </form>
        </Bande>
      </div>
    </main>
  );
}
