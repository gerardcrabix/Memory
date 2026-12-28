// État partagé : données en mémoire + actions. Chaque action écrit d'abord en
// base puis relit, pour que l'écran ne montre jamais une donnée non enregistrée.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as base from './donnees/base.js';
import * as nuage from './donnees/nuage.js';
import { assembler } from './donnees/cours.js';
import CHIFFRES from './donnees/chiffres.json';
import { JEUX } from './donnees/jeux.js';
import { METHODES } from './moteur/methodes.js';
import { questionDeJeu, tailler } from './moteur/eclair.js';
import { aRevoir, noter, prevoir } from './moteur/revision.js';
import { iso } from './moteur/dates.js';

const Ctx = createContext(null);
export const useMemoire = () => useContext(Ctx);

export function FournisseurMemoire({ children }) {
  const [d, setD] = useState(null);
  const [erreur, setErreur] = useState('');
  const [auj, setAuj] = useState(() => iso(new Date()));
  const [toast, setToast] = useState(null);
  const [nuageEtat, setNuageEtat] = useState(() => ({ connecte: nuage.connecte(), occupe: false, erreur: '' }));
  const minuterie = useRef(null);

  const relire = useCallback(async () => setD(await base.toutLire()), []);

  const synchroniser = useCallback(async () => {
    if (!nuage.connecte()) return;
    setNuageEtat({ connecte: true, occupe: true, erreur: '' });
    let probleme = '';
    try {
      await nuage.synchroniser();
    } catch (e) {
      probleme = e.message;
    }
    await relire();
    setNuageEtat({ connecte: nuage.connecte(), occupe: false, erreur: probleme });
  }, [relire]);
  // Petit délai : plusieurs gestes d'affilée partent ensemble.
  const bientot = useCallback(() => {
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(synchroniser, 1500);
  }, [synchroniser]);

  // Toute action passe ici : un échec d'écriture est montré, jamais avalé.
  const agir = useCallback(
    async (fn, message, annuler) => {
      try {
        await fn();
        await relire();
        if (message) setToast({ message, annuler, id: Date.now() });
        bientot();
        return true;
      } catch (e) {
        setToast({ message: `Échec de l'enregistrement : ${e.message}`, id: Date.now() });
        return false;
      }
    },
    [relire, bientot],
  );

  useEffect(() => {
    relire().catch((e) => setErreur(e.message));
    navigator.storage?.persist?.().catch(() => {});
  }, [relire]);

  const pret = !!d;
  // Au démarrage et à chaque retour au premier plan : jour courant et copie en ligne.
  useEffect(() => {
    if (!pret) return;
    const verifier = () => {
      if (document.visibilityState !== 'visible') return;
      setAuj(iso(new Date()));
      synchroniser();
    };
    verifier();
    document.addEventListener('visibilitychange', verifier);
    window.addEventListener('online', verifier);
    const t = setInterval(verifier, 10 * 6e4);
    return () => {
      document.removeEventListener('visibilitychange', verifier);
      window.removeEventListener('online', verifier);
      clearInterval(t);
    };
  }, [pret, synchroniser]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const valeur = useMemo(() => {
    if (!d) return null;
    const cours = assembler(d.fiches);
    const etats = new Map(d.etats.map((e) => [e.id, e]));
    const jeux = JEUX.flatMap((j) => tailler(j.cartes, d.perso, d.cartes).map(questionDeJeu));
    // Les questions de Formation et les cartes des jeux n'entrent en révision qu'une fois ratées.
    const actives = [...d.cartes.filter((c) => c.statut === 'gardee'), ...[...Object.values(cours.banque).flat(), ...jeux].filter((q) => etats.has(q.id))];
    const nouvelles = d.revisions.filter((r) => r.premiere && r.date === auj).length;
    return {
      ...d,
      ...cours,
      nomDuTest: (t) => JEUX.find((j) => `jeu:${j.id}` === t)?.nom ?? METHODES.find((m) => `methode:${m.id}` === t)?.nom ?? cours.nomDuTest(t),
      auj,
      etatDe: (id) => etats.get(id),
      prevues: prevoir(actives, d.etats, auj),
      file: aRevoir(actives, d.etats, auj, nouvelles),
      chiffres: CHIFFRES.map((c) => (d.images[c.n] ? { n: c.n, nom: d.images[c.n] } : c)),
      nuageEtat,
      synchroniser,
      agir,
      noterCarte(id, note) {
        const avant = etats.get(id);
        return agir(() => base.ecrire({
          etats: [{ ...noter(avant, note), id }],
          revisions: [{ id: base.nouvelId(), carteId: id, date: auj, note, premiere: !avant }],
        }));
      },
      finirTest(test, reponses) {
        const juste = reponses.filter((r) => r.juste).length;
        const rates = reponses.filter((r) => !r.juste).map(({ q }) => ({ ...noter(etats.get(q.id), 'rate'), id: q.id }));
        return agir(() => base.ecrire({ resultats: [{ id: base.nouvelId(), test, date: auj, juste, total: reponses.length }], etats: rates }));
      },
    };
  }, [d, auj, agir, nuageEtat, synchroniser]);

  if (erreur)
    return (
      <main className="page">
        <h1>Le stockage de cet appareil est inaccessible</h1>
        <p>{erreur}</p>
        <p>La navigation privée ou un réglage de confidentialité peut en être la cause.</p>
      </main>
    );
  if (!valeur) return <main className="page" aria-busy="true"><p>Ouverture…</p></main>;
  return (
    <Ctx.Provider value={valeur}>
      {children}
      <div className="toast" role="status" hidden={!toast}>
        {toast && (
          <>
            <span>{toast.message}</span>
            {toast.annuler && <button onClick={() => { toast.annuler(); setToast(null); }}>Annuler</button>}
          </>
        )}
      </div>
    </Ctx.Provider>
  );
}
