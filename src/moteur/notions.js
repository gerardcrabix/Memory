// Ranger les leçons par méthode, quel que soit le livre. Classement par mots-clés :
// le titre décide, sinon le principe. L'ordre du tableau est l'ordre d'apprentissage.
export const NOTIONS = [
  { cle: 'comprendre', id: 'bases', icone: 'idee', nom: '1. Mémoire et attention', aide: 'comment on retient, pourquoi on oublie', mots: 'attention|concentration|memoire (a|de) (court|long|travail)|encodage|types de memoire|cerveau|comprendre' },
  { cle: 'reviser', id: 'bases', icone: 'idee', nom: '2. Réviser au bon moment', aide: 'se tester, espacer', mots: 'repetition|espace[se]?\\b|espacement|revis|revoir|oubli|rappel|reactiv|consolid|flash|se tester|auto-?test' },
  { cle: 'images', id: 'cours', icone: 'livre', nom: '3. Images et associations', aide: 'la base de toutes les méthodes', mots: 'association|associer|image|imagin|visualis|les (cinq )?sens\\b|methode du sac' },
  { cle: 'chaine', id: 'listes', icone: 'liste', nom: '4. Histoire en chaîne', aide: 'retenir une liste dans l’ordre', mots: 'chaine|enchain|histoire|recit|concatenation|acrostiche|methode du sel|\\bliste' },
  { cle: 'palais', id: 'listes', icone: 'liste', nom: '5. Palais de mémoire', aide: 'ranger les images dans des lieux', mots: 'palais|\\blieux?\\b|loci|itineraire|parcours|piece|chambre romaine' },
  { cle: 'chiffres', id: 'chiffres', icone: 'chiffres', nom: '6. Chiffres et dates', aide: 'major system, table, PAO', mots: 'major|chiffre|nombre|numero|\\bdates?\\b|\\bcodes?\\b|dominic|\\bpao\\b|table de rappel|\\bpi\\b' },
  { cle: 'noms', id: 'listes', icone: 'liste', nom: '7. Noms, visages et langues', aide: 'associer un mot à une personne ou à un sens', mots: 'visage|prenom|\\bnoms?\\b|langue|vocabulaire|orthographe|mots? etranger|capitale' },
  { cle: 'etudes', id: 'cours', icone: 'livre', nom: '8. Textes, cours et lectures', aide: 'notes, cartes mentales, discours', mots: 'lecture|\\blire\\b|texte|\\bcours\\b|\\bnotes?\\b|carte (mentale|heuristique)|mind|discours|examen|etud|schema|resum' },
  { cle: 'vie', id: 'biblio', icone: 'idee', nom: '9. Hygiène de vie', aide: 'sommeil, stress, santé', mots: 'sommeil|dormir|aliment|nutrition|sport|activite physique|stress|sante|\\bage\\b|vieilli|emotion|motivation' },
  { cle: 'autres', id: 'livre', icone: 'livre', nom: 'Le reste', aide: 'à parcourir à l’occasion', mots: null },
];

const plat = (s) => (s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
// Les méthodes précises passent avant les mots généraux (« image », « cours »).
const PRIORITE = ['palais', 'chiffres', 'noms', 'chaine', 'reviser', 'vie', 'etudes', 'comprendre', 'images'];
const REGLES = PRIORITE.map((cle) => [cle, new RegExp(NOTIONS.find((n) => n.cle === cle).mots)]);

export function notionDe(lecon) {
  for (const texte of [lecon.titre, lecon.principe]) {
    const t = plat(texte);
    const r = REGLES.find(([, re]) => re.test(t));
    if (r) return r[0];
  }
  return 'autres';
}
