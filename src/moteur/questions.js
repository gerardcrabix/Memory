// Questions et tests. Fonctions pures.
const ARTICLES = /^(le|la|les|l|un|une|des|du|de|mme|m) +/;
// Accents, articles, majuscules, ponctuation et pluriel simple ne comptent pas.
export const normaliser = (x) =>
  String(x).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N} ]/gu, ' ').trim().replace(ARTICLES, '').replace(/ /g, '').replace(/s$/, '');

export function estJuste(q, reponse) {
  if (q.options) return q.options.every((o, i) => o.juste === reponse.includes(i));
  const r = normaliser(reponse);
  return r !== '' && q.reponses.some((x) => normaliser(x) === r);
}
export const bonneReponse = (q) => (q.options ? q.options.filter((o) => o.juste).map((o) => o.texte).join(', ') : q.reponses[0]);

export function melanger(L, hasard = Math.random) {
  const T = [...L];
  for (let i = T.length - 1; i > 0; i--) {
    const k = Math.floor(hasard() * (i + 1));
    [T[i], T[k]] = [T[k], T[i]];
  }
  return T;
}

// Une carte-image se pose dans les deux sens : l'image fait dire la valeur, ou la
// valeur fait retrouver l'image parmi quatre. Les autres cartes restent telles quelles.
export const titreCarte = (c) => (c.image ? [c.valeur, c.mot].filter(Boolean).join(' : ') : c.question);
export function poser(c, cartes, hasard = Math.random) {
  if (!c.image) return c;
  const nombre = /^\d+$/.test(c.valeur);
  // La même image peut servir à deux valeurs : les deux réponses sont justes.
  const jumelles = cartes.filter((x) => x.image === c.image && x.paquet === c.paquet && x.valeur !== c.valeur);
  const explication = [titreCarte(c), c.explication, ...jumelles.map((x) => `Aussi ${titreCarte(x)}`)].filter(Boolean).join('. ');
  const autres = new Map(melanger(cartes.filter((x) => x.image && x.image !== c.image && !x.question && x.paquet === c.paquet && x.valeur !== c.valeur && /^\d+$/.test(x.valeur) === nombre), hasard).map((x) => [x.valeur, x]));
  if (!c.question && autres.size >= 3 && hasard() < 0.5) {
    const options = [c, ...[...autres.values()].slice(0, 3)].map((x) => ({ image: x.image, texte: x.mot || x.valeur, juste: x === c }));
    return { id: c.id, paquet: c.paquet, page: c.page, question: nombre ? `Quelle image représente le ${c.valeur} ?` : `Quelle image représente : ${c.valeur} ?`, options, explication };
  }
  const reponses = [c, ...jumelles].flatMap((x) => [x.valeur, ...(nombre ? [String(Number(x.valeur))] : [])]);
  return { id: c.id, paquet: c.paquet, page: c.page, image: c.image, nombre, question: c.question ?? (nombre ? 'Quel nombre représente cette image ?' : 'Que représente cette image ?'), reponses, explication };
}

export const EXAMEN = { nombre: 40, seuil: 35 };
export function composer(test, banque, hasard) {
  if (banque[test]) return melanger(banque[test], hasard);
  // « livre:xxx » : dix questions prises dans toutes les fiches du livre.
  const livre = test.startsWith('livre:') && `${test.slice(6)}-`;
  const tout = melanger(Object.entries(banque).filter(([id]) => !livre || id.startsWith(livre)).flatMap(([, Q]) => Q), hasard);
  return tout.slice(0, test === 'examen' ? EXAMEN.nombre : 10);
}
