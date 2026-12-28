import cours from './lecons.json';
import QUESTIONS from './questions.json';

const THEMES = { bases: ['idee', 'oublier, se tester, espacer'], cours: ['livre', 'comprendre avant de retenir'], listes: ['liste', 'courses, discours, visages, langues'], chiffres: ['chiffres', 'codes, dates, longs nombres'] };
const GROUPES = cours.groupes.map((g) => ({ ...g, icone: THEMES[g.id][0], aide: THEMES[g.id][1], cle: g.id }));
const INTEGREES = cours.lecons;

// Tout le cours : les leçons de l'app, puis une fiche par idée de livre.
export function assembler(fiches) {
  const F = [...fiches].sort((a, b) => a.livre.titre.localeCompare(b.livre.titre) || a.ordre - b.ordre || a.id.localeCompare(b.id));
  const lecons = [...INTEGREES, ...F.map((f) => ({ ...f, groupe: `livre:${f.livre.id}` }))];
  const livres = [...new Map(F.map((f) => [f.livre.id, f.livre])).values()];
  const banque = { ...QUESTIONS, ...Object.fromEntries(F.map((f) => [f.id, f.questions])) };
  const parQuestion = new Map(lecons.flatMap((l) => banque[l.id].map((q) => [q.id, l])));
  const leconDe = (id) => lecons.find((l) => l.id === id);
  return {
    lecons, livres, banque, leconDe,
    groupes: [...GROUPES, ...livres.map((l) => ({ id: 'livre', cle: `livre:${l.id}`, nom: l.titre, icone: 'livre', aide: l.auteur }))],
    leconDeQuestion: (id) => parQuestion.get(id),
    nomDuTest: (t) => ({ melange: 'Test mélangé', examen: 'Examen' })[t] ?? leconDe(t)?.titre ?? livres.find((l) => `livre:${l.id}` === t)?.titre ?? 'Test',
  };
}
