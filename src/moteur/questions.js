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

export const EXAMEN = { nombre: 40, seuil: 35 };
export function composer(test, banque, hasard) {
  if (banque[test]) return melanger(banque[test], hasard);
  // « livre:xxx » : dix questions prises dans toutes les fiches du livre.
  const livre = test.startsWith('livre:') && `${test.slice(6)}-`;
  const tout = melanger(Object.entries(banque).filter(([id]) => !livre || id.startsWith(livre)).flatMap(([, Q]) => Q), hasard);
  return tout.slice(0, test === 'examen' ? EXAMEN.nombre : 10);
}
