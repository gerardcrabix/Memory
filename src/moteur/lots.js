// Lots préparés par Claude hors de l'app, puis collés ou importés. Tout est
// contrôlé avant d'être écrit : un lot fautif ne change rien.
export const TONS = {
  serieux: { nom: 'Sérieux', aide: 'images nettes, partageables au travail', consigne: 'des images nettes, concrètes et partageables au travail' },
  borderline: {
    nom: 'Borderline',
    aide: 'absurde, trash, humour noir',
    consigne: "l'absurde, le trash, l'humour noir et la vulgarité, sans retenue de ton. Restent exclus : toute sexualisation de mineurs, la haine visant un groupe, l'humiliation ou la sexualisation de personnes réelles",
  },
};

export const demandeCartes = (nombre) => `Voici un document joint ou collé dans ce message. Prépare ${nombre} questions pour l'apprendre, dans l'esprit du code de la route.

Règles :
- Uniquement ce qui est écrit dans le document. N'invente rien.
- Chaque question cite le passage exact, mot pour mot, avec sa page ou sa section.
- Choix multiple : 3 ou 4 options, une ou plusieurs justes, erreurs plausibles. Réponse courte : « reponses » contient toutes les formes acceptées.
- Une explication d'une phrase par question.

Réponds seulement avec ce JSON :
{"titre":"…","auteur":"…","cartes":[
{"question":"…","options":[{"texte":"…","juste":true},{"texte":"…","juste":false}],"explication":"…","citation":"…","page":"p. 12"},
{"question":"…","reponses":["…"],"explication":"…","citation":"…","page":"p. 13"}
]}`;

export const demandeHistoire = (donnees, ton) => `Invente une histoire en français pour retenir ces données, dans cet ordre :
${donnees.map((d, i) => `${i + 1}. ${d}`).join('\n')}

Règles :
- Une scène par donnée, une ou deux phrases. Chaque scène déclenche la suivante par une action.
- La scène doit faire deviner la donnée, sans l'écrire.
- Aucun nombre dans le récit s'il ne fait pas partie des données.
- Ton : ${TONS[ton].consigne}.

Réponds seulement avec ce JSON, dans le même ordre :
{"titre":"…","scenes":[${donnees.map((d) => `{"donnee":${JSON.stringify(d)},"texte":"…"}`).join(',')}]}`;

function lireJson(texte) {
  // Claude entoure parfois sa réponse d'une phrase ou d'un bloc de code.
  const s = String(texte);
  try {
    const o = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
    if (o && typeof o === 'object') return o;
  } catch { /* message commun ci-dessous */ }
  throw new Error('ce texte ne contient pas le JSON attendu');
}
const mot = (x) => (typeof x === 'string' ? x.trim() : '');

export function lireCartes(texte) {
  const lot = lireJson(texte);
  if (!mot(lot.titre)) throw new Error('le titre du document manque');
  if (!Array.isArray(lot.cartes) || !lot.cartes.length) throw new Error('le lot ne contient aucune carte');
  if (lot.cartes.length > 500) throw new Error('500 cartes au plus par lot');
  const cartes = lot.cartes.map((c, i) => {
    const ko = (quoi) => { throw new Error(`carte ${i + 1} : ${quoi}`); };
    const question = mot(c?.question) || ko('question vide');
    const citation = mot(c.citation) || ko('aucune citation du document');
    const base = { question, citation, page: mot(c.page), explication: mot(c.explication) };
    if (Array.isArray(c.options)) {
      const options = c.options.map((o) => ({ texte: mot(o?.texte) || ko('option vide'), juste: o.juste === true }));
      if (options.length < 2 || options.length > 6) ko('il faut 2 à 6 options');
      if (!options.some((o) => o.juste)) ko('aucune option juste');
      if (options.every((o) => o.juste)) ko('toutes les options sont justes');
      return { ...base, options };
    }
    const reponses = (Array.isArray(c.reponses) ? c.reponses : []).map(mot).filter(Boolean);
    return reponses.length ? { ...base, reponses } : ko('ni options ni réponse');
  });
  return { titre: mot(lot.titre), auteur: mot(lot.auteur), cartes };
}

// Chaque donnée doit avoir sa scène, dans l'ordre.
export function lireHistoire(texte, donnees) {
  const lot = lireJson(texte);
  const S = Array.isArray(lot.scenes) ? lot.scenes : [];
  if (S.length !== donnees.length) throw new Error(`${donnees.length} scènes attendues, ${S.length} reçues`);
  const scenes = donnees.map((donnee, i) => {
    if (mot(S[i]?.donnee).toLowerCase() !== donnee.toLowerCase()) throw new Error(`scène ${i + 1} : « ${donnee} » attendu`);
    if (!mot(S[i].texte)) throw new Error(`scène ${i + 1} : texte vide`);
    return { donnee, texte: mot(S[i].texte) };
  });
  return { titre: mot(lot.titre), scenes };
}
export const lireDonnees = (texte) => (texte.includes('\n') ? texte.split('\n') : texte.split(/[,;]/)).map((x) => x.trim()).filter(Boolean);
