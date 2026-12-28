import cours from './lecons.json';

const THEMES = { bases: ['idee', 'oublier, se tester, espacer'], cours: ['livre', 'comprendre avant de retenir'], listes: ['liste', 'courses, discours, visages, langues'], chiffres: ['chiffres', 'codes, dates, longs nombres'] };
export const GROUPES = cours.groupes.map((g) => ({ ...g, icone: THEMES[g.id][0], aide: THEMES[g.id][1] }));
export const LECONS = cours.lecons;
export const leconDe = (id) => LECONS.find((l) => l.id === id);
export const nomDuTest = (t) => (t === 'melange' ? 'Test mélangé' : t === 'examen' ? 'Examen' : (leconDe(t)?.titre ?? 'Test'));
