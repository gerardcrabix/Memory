// Texte d'un document déjà lu : une liste de parties { nom, texte }, une par
// page de PDF ou par section d'EPUB.

// Ce que Claude reçoit en une fois. Au-delà, on choisit une partie du document.
export const LIMITE = 150_000;

// Césures, espaces, apostrophes et ligatures changent à l'extraction ; les lettres, non.
const lettres = (x) => x.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Une section plus longue que la limite est coupée entre deux paragraphes.
export function decouper(parties, max = LIMITE) {
  return parties.flatMap(({ nom, texte }) => {
    if (texte.length <= max) return [{ nom, texte }];
    const L = [];
    for (let reste = texte; reste;) {
      const saut = reste.lastIndexOf('\n', max);
      const n = reste.length <= max ? reste.length : saut > max / 2 ? saut : max;
      L.push(reste.slice(0, n));
      reste = reste.slice(n);
    }
    return L.map((t, i) => ({ nom: `${nom} (${i + 1}/${L.length})`, texte: t }));
  });
}
export const taille = (parties) => parties.reduce((n, p) => n + p.texte.length, 0);
// Dernière partie que l'on peut prendre d'un coup en partant de « de ».
export function jusquOu(parties, de, max = LIMITE) {
  let n = parties[de].texte.length;
  let i = de;
  while (i + 1 < parties.length && n + parties[i + 1].texte.length <= max) n += parties[++i].texte.length;
  return i;
}
export const enTexte = (parties) => parties.map((p) => `[${p.nom}]\n${p.texte.trim()}`).join('\n\n');

// Cherche une citation mot pour mot ; rend le nom de la partie où elle commence.
export function chercheur(parties) {
  let tout = '';
  const debuts = parties.map((p) => {
    const d = tout.length;
    tout += lettres(p.texte);
    return d;
  });
  return (citation) => {
    const c = lettres(citation);
    const i = c.length < 8 ? -1 : tout.indexOf(c);
    return i < 0 ? null : parties[debuts.findLastIndex((d) => d <= i)].nom;
  };
}
