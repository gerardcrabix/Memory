// Cartes-images d'un PDF : l'app découpe les images, Claude lit leur légende et
// dit où la réponse est écrite, l'app la cache.
import { useEffect, useRef, useState } from 'react';
import { imagesPdf, masquer } from '../moteur/lecture.js';
import { demandeImages, lireImages } from '../moteur/lots.js';
import { useDemander } from './demander.js';

const PAGES = 20;

export default function ImagesPdf({ doc, recevoir }) {
  const demander = useDemander();
  const [possible, setPossible] = useState(null);
  const [de, setDe] = useState(1);
  const [a, setA] = useState(Math.min(PAGES, doc.pages));
  const [encours, setEncours] = useState('');
  const [msg, setMsg] = useState('');
  const arret = useRef(null);
  useEffect(() => {
    let ici = true;
    demander?.limites().then((l) => ici && setPossible(l?.images ?? false));
    return () => { ici = false; };
  }, [demander]);
  useEffect(() => () => arret.current?.abort(), []);
  if (!demander || possible === false) return <p className="condition">La lecture des images demande Claude, et elle n’est pas disponible ici.</p>;
  const trop = a - de + 1 > PAGES;
  const lancer = async () => {
    const c = new AbortController();
    arret.current = c;
    setMsg('');
    setEncours('Découpage des images…');
    const cartes = [];
    let total = 0;
    let souci = '';
    try {
      const { images, planches } = await imagesPdf(doc.fichier, de, a);
      total = images.length;
      if (!total) throw new Error('aucune image dans ces pages');
      const pas = Math.max(1, Math.min(4, possible.maxCount ?? 1));
      for (let i = 0; i < planches.length && !c.signal.aborted; i += pas) {
        const lot = planches.slice(i, i + pas);
        setEncours(`Claude regarde les images ${lot[0].ids[0]} à ${lot.at(-1).ids.at(-1)} sur ${total}.`);
        const r = await demander(demandeImages(doc.titre), { signal: c.signal, images: lot.map((x) => x.image) });
        if (!r) break;
        const ids = new Set(lot.flatMap((x) => x.ids));
        for (const x of lireImages(r.text)) {
          if (!ids.delete(x.id)) continue;
          const { toile, page } = images[x.id - 1];
          cartes.push({ image: masquer(toile, x.cacher), valeur: x.valeur, mot: x.mot, explication: x.explication, page: `p. ${page}` });
        }
      }
    } catch (e) {
      souci = e.message;
    }
    setEncours('');
    // Ce qui a été lu avant un arrêt ou une panne est gardé.
    if (cartes.length) await recevoir(cartes, total);
    else if (!c.signal.aborted) setMsg(`Rien n'a été ajouté : ${souci || 'Claude n’a reconnu aucune image à apprendre'}.`);
  };
  const pages = Array.from({ length: doc.pages }, (_, i) => <option key={i}>{i + 1}</option>);
  return (
    <div className="claude">
      <p>Chaque image devient une carte. L’app vous demandera sa réponse, ou de retrouver la bonne image. Si la réponse est écrite dessus, elle sera cachée.</p>
      {doc.pages > 1 && (
        <div className="etendue">
          <label className="champ">De la page<select value={de} onChange={(e) => { const n = Number(e.target.value); setDe(n); setA(Math.min(doc.pages, Math.max(n, Math.min(a, n + PAGES - 1)))); }}>{pages}</select></label>
          <label className="champ">À la page<select value={a} onChange={(e) => setA(Number(e.target.value))}>{pages.slice(de - 1)}</select></label>
        </div>
      )}
      {trop && <p className="condition">{PAGES} pages au plus à la fois.</p>}
      {encours ? <div className="attente"><p role="status">{encours} Cela peut prendre quelques minutes.</p><button type="button" onClick={() => arret.current.abort()}>Arrêter</button></div>
        : <button type="button" className="plein" disabled={trop || !possible} onClick={lancer}>Créer les cartes-images</button>}
      <p className="discret">Les pages partent vers Claude, avec votre compte, et comptent dans vos limites d’utilisation.</p>
      <p role="status" className="condition">{msg}</p>
    </div>
  );
}
