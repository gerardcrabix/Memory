// Les exemples à manipuler dans les leçons.
import { useState } from 'react';
import { Images } from './Dessin.jsx';
import { useMemoire } from '../Memoire.jsx';

function Courbe() {
  const [rev, setRev] = useState(true);
  return (
    <>
      <svg className="courbe" role="img" aria-label="Schéma : le souvenir chute vite puis lentement. Avec des révisions, il remonte et baisse moins vite." viewBox="0 0 360 220">
        <path className="axe" d="M20 14V196H350" />
        <text x="28" y="24">Souvenir</text><text x="350" y="213" textAnchor="end">Temps</text>
        <path className="sans" d="M20 40C36 130 70 162 350 178" />
        <text className="t-sans" x="350" y="168" textAnchor="end">Sans révision</text>
        {rev && <><path className="avec" d="M20 40C26 75 34 95 48 108V40C62 68 82 84 106 90V40C136 60 170 72 200 76V40C250 50 300 58 350 62" /><text className="t-avec" x="350" y="84" textAnchor="end">Avec trois révisions</text></>}
      </svg>
      <button onClick={() => setRev(!rev)}>{rev ? 'Retirer les révisions' : 'Ajouter trois révisions'}</button>
      <p className="discret">Schéma de principe, sans valeurs mesurées.</p>
    </>
  );
}

function Attente() {
  const [R, setR] = useState([true, true, true]);
  let jour = 1;
  let attente = 1;
  const lignes = R.map((su) => {
    const ici = { jour, su, dans: su ? attente : 1 };
    jour += ici.dans;
    attente = su ? ici.dans * 2 : 2;
    return ici;
  });
  const plein = R.length >= 8;
  return (
    <>
      <p><b>Jour {jour}, révision {R.length + 1}.</b> La réponse vous est-elle revenue, sans regarder ?</p>
      <div className="actions"><button className="plein" disabled={plein} onClick={() => setR([...R, true])}>Oui</button><button disabled={plein} onClick={() => setR([...R, false])}>Non</button><button className="lien" onClick={() => setR([])}>Recommencer</button></div>
      <ol className="attentes">{lignes.map((l, i) => <li key={i} className={l.su ? '' : 'oubli'}><b>Jour {l.jour}</b><i style={{ width: `${Math.min(40, 4 + l.dans * 1.2)}%` }} /><span>{l.su ? 'su' : 'oublié'}, {l.dans} jour{l.dans > 1 ? 's' : ''}</span></li>)}</ol>
      <p className="discret">Règle simplifiée pour comprendre : une réussite double l’attente, un échec la ramène à un jour. L’application calcule des délais plus fins pour chaque carte.</p>
    </>
  );
}

function Numero() {
  const { chiffres } = useMemoire();
  const [num, setNum] = useState('3412');
  const perso = chiffres.some((c) => !c.d);
  return (
    <>
      <Images L={chiffres} />
      <label className="champ" htmlFor="numero"><b>Votre numéro, 4 chiffres par scène</b><input id="numero" inputMode="numeric" maxLength={4} value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
      {num && <Images L={[...num].map((n) => chiffres[n])} />}
      {num === '3412' && !perso && <p>Un trident transperce un trèfle géant. Le trèfle prend feu sur une bougie. La bougie coule sur un cygne, qui hurle.</p>}
      {num && (num !== '3412' || perso) && <p>À vous : faites se toucher ces objets, dans l’ordre.</p>}
      <p className="discret">5, 6, 7 et 9 sont des propositions. Vous pouvez changer les dix images dans Réglages.</p>
    </>
  );
}
export const OUTILS = { courbe: Courbe, attente: Attente, numero: Numero };
export const TITRES = { courbe: 'La courbe de l’oubli', attente: 'Exemple : suivez une carte, jour après jour', numero: 'Exemple : raconter un numéro' };
