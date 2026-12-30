// Un learning : un cas concret rangé dans un palais, une saynète par date.
// { "type": "learning", "id", "titre", "intro", "etapes": [{ "nom", "lieu", "image",
//   "dates": [{ "quand", "annee", "mots", "saynete" }] }] }
const mot = (x, max = 600) => (typeof x === 'string' ? x.trim().slice(0, max) : '');

function lire(texte) {
  try {
    return JSON.parse(texte.replace(/^\uFEFF/, '').trim());
  } catch {
    throw new Error('ce fichier n’est pas un JSON lisible');
  }
}

// Un fichier : un learning, ou plusieurs avec { "type": "learnings", "learnings": [...] }.
export function lireLearnings(texte) {
  const d = lire(texte);
  if (d?.type !== 'learnings') return [unLearning(d)];
  if (!Array.isArray(d.learnings) || !d.learnings.length || d.learnings.length > 200) throw new Error('il faut de 1 à 200 learnings');
  const L = d.learnings.map((l, i) => {
    try {
      return unLearning(l);
    } catch (e) {
      throw new Error(`learning ${i + 1} : ${e.message}`);
    }
  });
  if (new Set(L.map((l) => l.id)).size < L.length) throw new Error('deux learnings ont le même identifiant');
  return L;
}

export const lireLearning = (texte) => unLearning(lire(texte));

function unLearning(d) {
  if (d?.type !== 'learning') throw new Error('ce fichier n’est pas un learning');
  const id = mot(d.id, 40);
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('identifiant de learning absent ou invalide');
  const titre = mot(d.titre, 120);
  if (!titre) throw new Error('le titre manque');
  if (!Array.isArray(d.etapes) || !d.etapes.length || d.etapes.length > 40) throw new Error('il faut de 1 à 40 étapes');
  const etapes = d.etapes.map((e, i) => {
    const nom = mot(e?.nom, 80);
    if (!nom) throw new Error(`étape ${i + 1} : nom absent`);
    const dates = (Array.isArray(e.dates) ? e.dates : []).map((x) => {
      const annee = mot(x?.annee, 4);
      if (!/^\d{3,4}$/.test(annee)) throw new Error(`étape ${i + 1} : année invalide`);
      return { quand: mot(x.quand, 80), annee, mots: mot(x.mots, 120), saynete: mot(x.saynete) };
    });
    return { nom, lieu: mot(e.lieu, 80) || `Lieu ${i + 1}`, image: mot(e.image), dates };
  });
  return { id, titre, intro: mot(d.intro), domaine: mot(d.domaine, 40), etapes };
}

// Les paires d'une année : 1715 donne 17 et 15.
export const paires = (annee) => (annee.length === 4 ? [annee.slice(0, 2), annee.slice(2)] : [annee.slice(0, 1).padStart(2, '0'), annee.slice(1)]);

// Les learnings rangés par domaine. Le champ « domaine » du fichier décide, sinon son titre.
export const DOMAINES = [
  { cle: 'histoire', id: 'cours', icone: 'livre', nom: 'Histoire', mots: 'histoire|\\brois?\\b|merovingien|carolingien|capetien|valois|bourbon|napoleon|dynast|guerre|revolution|\\bonu\\b|secretaire|president' },
  { cle: 'geographie', id: 'bases', icone: 'idee', nom: 'Géographie', mots: 'geograph|sommet|montagne|capitale|\\bpays\\b|fleuve|departement|ocean|continent' },
  { cle: 'culture', id: 'listes', icone: 'liste', nom: 'Littérature et arts', mots: 'litterature|nobel|\\barts?\\b|peint|cinema|musique|roman|poe[ms]' },
  { cle: 'sciences', id: 'biblio', icone: 'idee', nom: 'Sciences', mots: 'science|element|atome|anatomie|\\bos\\b|muscle|planete|corps' },
  { cle: 'nombres', id: 'chiffres', icone: 'chiffres', nom: 'Nombres', mots: '\\bpi\\b|decimale|nombre|chiffre' },
  { cle: 'autres', id: 'livre', icone: 'livre', nom: 'Autres', mots: null },
];
const plat = (s) => (s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export function domaineDe(l) {
  const dit = DOMAINES.find((d) => plat(d.nom) === plat(l.domaine) || d.cle === plat(l.domaine));
  if (dit) return dit.cle;
  const t = plat(`${l.id} ${l.titre}`);
  return (DOMAINES.find((d) => d.mots && new RegExp(d.mots).test(t)) ?? DOMAINES.at(-1)).cle;
}
