// Jeux éclair : quatre choix, on touche, on enchaîne. Fonctions pures.
import { melanger } from './questions.js';

// Le major system de la personne : les images à deux chiffres de ses documents,
// validées ou non, ce sont les siennes.
export const siennes = (miennes = []) => miennes.filter((c) => c.statut !== 'ecartee' && c.image && !c.question && /^\d\d$/.test(c.valeur));

// Une carte telle que la personne la veut. Pour la table, ses mots passent avant
// ceux de l'app, qui complètent les nombres absents et restent marqués « proposé ».
export function tailler(cartes, perso = {}, miennes = []) {
  const doc = new Map();
  for (const c of siennes(miennes)) {
    const L = doc.get(c.valeur) ?? [];
    if (!L.some((x) => x.mot === c.mot)) doc.set(c.valeur, [...L, c]);
  }
  return cartes.flatMap((c) => {
    const L = c.nombre && doc.get(c.nombre);
    if (!L) return [{ ...c, ...(c.nombre && { propose: true }), ...perso[c.id] }];
    const variantes = L.map(({ mot, image, explication }) => ({ mot, image, explication }));
    const verso = L.map((x) => x.mot).filter(Boolean).join(' ou ') || c.nombre;
    return [{ ...c, verso, sons: '', image: L[0].image, variantes, histoire: L.map((x) => x.explication).filter(Boolean).join(' · ') || verso, ...perso[c.id] }];
  });
}

// La même carte en question à taper, pour la révision espacée.
export const questionDeJeu = (c) => ({
  id: c.id,
  question: c.nombre ? `Quel est votre mot pour le ${c.nombre} ?` : c.recto,
  reponses: [c.verso, ...c.verso.split(/,| ou /)].map((x) => x.trim()).filter(Boolean),
  explication: c.histoire,
});

export function eclair(jeu, cartes, nombre = 10, hasard = Math.random) {
  return melanger(cartes, hasard).slice(0, nombre).map((c) => {
    // La table se joue dans les deux sens.
    const retour = !!c.nombre && hasard() < 0.5;
    const face = (x) => (retour ? x.recto : x.verso);
    const juste = face(c);
    // Dans la table, les autres mots du paquet sont les vrais pièges.
    const autres = melanger(cartes.length >= 4 ? cartes : jeu.cartes, hasard);
    const faux = [...new Set(autres.map(face).filter((x) => x !== juste))].slice(0, 3);
    return {
      id: c.id, carte: c, retour,
      enonce: retour ? c.verso : c.recto,
      consigne: c.nombre ? (retour ? 'Quel nombre ?' : 'Quel mot ?') : '',
      image: retour ? c.image : undefined,
      choix: melanger([{ texte: juste, juste: true }, ...faux.map((texte) => ({ texte, juste: false }))], hasard),
    };
  });
}
