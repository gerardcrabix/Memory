// Jeux éclair : quatre choix, on touche, on enchaîne. Fonctions pures.
import { melanger } from './questions.js';

// Une carte telle que la personne la veut : sa propre version d'abord, puis, pour
// la table, le mot et l'image de son document.
export function tailler(cartes, perso = {}, miennes = []) {
  const doc = new Map(miennes.filter((c) => c.statut === 'gardee' && c.image && !c.question).map((c) => [c.valeur, c]));
  return cartes.map((c) => {
    const d = c.nombre && doc.get(c.nombre);
    return { ...c, ...(d && { verso: d.mot || c.verso, image: d.image, histoire: d.explication || d.mot }), ...perso[c.id] };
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
