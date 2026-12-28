// Jeux éclair : quatre choix, on touche, on enchaîne. Fonctions pures.
import { melanger } from './questions.js';

// Le major system de la personne : les images à deux chiffres de ses documents,
// validées ou non, ce sont les siennes.
export const siennes = (miennes = []) => miennes.filter((c) => c.statut !== 'ecartee' && c.image && !c.question && /^\d\d$/.test(c.valeur));

// Une carte telle que la personne la veut. Pour la table, son système remplace
// celui de l'app en entier : un nombre qu'elle n'a pas n'est pas inventé.
export function tailler(cartes, perso = {}, miennes = []) {
  const doc = new Map();
  for (const c of siennes(miennes)) {
    const L = doc.get(c.valeur) ?? [];
    if (!L.some((x) => x.mot === c.mot)) doc.set(c.valeur, [...L, c]);
  }
  return cartes.flatMap((c) => {
    if (!c.nombre || !doc.size) return [{ ...c, ...perso[c.id] }];
    const L = doc.get(c.nombre);
    if (!L) return [];
    const variantes = L.map(({ mot, image, explication }) => ({ mot, image, explication }));
    const verso = L.map((x) => x.mot).filter(Boolean).join(' ou ') || c.nombre;
    return [{ ...c, verso, sons: '', image: L[0].image, variantes, histoire: L.map((x) => x.explication).filter(Boolean).join(' · ') || verso, ...perso[c.id] }];
  });
}

// La même carte en question à taper, pour la révision espacée.
export const questionDeJeu = (c, jeu) => ({
  id: c.id,
  question: c.nombre ? `Quel est votre mot pour le ${c.nombre} ?` : [c.recto, jeu.question].filter(Boolean).join(' : '),
  reponses: [c.verso, ...c.verso.split(/,| ou /)].map((x) => x.trim()).filter(Boolean),
  explication: c.histoire,
});

// De fausses années du même siècle : sinon le siècle souffle la réponse.
function annees(juste, hasard) {
  const s = Math.floor(Number(juste) / 100) * 100;
  const L = new Set();
  while (L.size < 3) {
    const a = s + Math.floor(hasard() * (s >= 2000 ? 25 : 100));
    if (String(a) !== juste) L.add(String(a));
  }
  return [...L];
}

export function eclair(jeu, cartes, nombre = 10, hasard = Math.random) {
  return melanger(cartes, hasard).slice(0, nombre).map((c) => {
    // La table se joue dans les deux sens.
    const retour = !!c.nombre && hasard() < 0.5;
    const face = (x) => (retour ? x.recto : x.verso);
    const juste = face(c);
    let faux;
    if (jeu.id === 'dates') faux = annees(juste, hasard);
    else {
      // Dans la table, les voisins de la même dizaine sont les vrais pièges.
      const autres = melanger(cartes.length >= 4 ? cartes : jeu.cartes, hasard);
      faux = [...new Set(autres.map(face).filter((x) => x !== juste))].slice(0, 3);
    }
    return {
      id: c.id, carte: c, retour,
      enonce: retour ? c.verso : c.recto,
      consigne: c.nombre ? (retour ? 'Quel nombre ?' : 'Quel mot ?') : jeu.question ?? '',
      image: retour ? c.image : undefined,
      choix: melanger([{ texte: juste, juste: true }, ...faux.map((texte) => ({ texte, juste: false }))], hasard),
    };
  });
}
