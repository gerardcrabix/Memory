import { chargeLe, heureDe } from '../src/moteur/dates.js';
import { domaineDe } from '../src/moteur/learnings.js';
import { notionDe } from '../src/moteur/notions.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JEUX } from '../src/donnees/jeux.js';
import { METHODES, juste as bonne, niveau, partie } from '../src/moteur/methodes.js';
import { lireLearning, lireLearnings, paires } from '../src/moteur/learnings.js';
import { eclair, questionDeJeu, tailler } from '../src/moteur/eclair.js';
import { aRevoir, joursAvant, noter, prevoir } from '../src/moteur/revision.js';
import { poser, composer, estJuste, normaliser } from '../src/moteur/questions.js';
import { demandeCartes, demandeHistoire, lireCartes, lireDonnees, lireFiches, lireHistoire, lireImages } from '../src/moteur/lots.js';
import { chercheur, decouper, jusquOu } from '../src/moteur/document.js';
import { ajouterJours, iso } from '../src/moteur/dates.js';

const json = (f) => JSON.parse(readFileSync(new URL(`../src/donnees/${f}.json`, import.meta.url)));
const BANQUE = json('questions');
const { groupes, lecons } = json('lecons');

test('chaque leçon a son test, et chaque question une seule lecture possible', () => {
  assert.equal(lecons.length, 16);
  assert.deepEqual(Object.keys(BANQUE).sort(), lecons.map((l) => l.id).sort());
  const ids = new Set();
  for (const [lecon, Q] of Object.entries(BANQUE)) {
    assert.ok(Q.length >= 3, lecon);
    for (const q of Q) {
      ids.add(q.id);
      assert.ok(q.explication, q.id);
      if (q.options) assert.equal(q.options.filter((o) => o.juste).length, 1, q.id);
      else assert.ok(estJuste(q, q.reponses[0].toUpperCase()), q.id);
    }
  }
  assert.equal(ids.size, 48);
  // Une question doit se comprendre seule : ni renvoi au cours, ni énoncé télégraphique.
  for (const q of Object.values(BANQUE).flat()) {
    assert.doesNotMatch(q.question, /du cours|de la leçon/, q.id);
    assert.ok(q.question.length >= 35, q.id);
    // Une question ne souffle pas le code qu'elle fait réviser.
    assert.doesNotMatch(q.question, /devient une lettre|chaque chiffre a une|vaut \d|\b\d (est|A|pour) /, q.id);
  }
  for (const l of lecons) assert.ok(l.principe && l.piege && groupes.some((g) => g.id === l.groupe), l.id);
});

test('réponses tapées : accents, articles et pluriels ne comptent pas', () => {
  assert.equal(normaliser('L’Évier'), 'evier');
  assert.equal(normaliser('des Œufs'), 'oeuf');
  assert.ok(estJuste({ reponses: ['fenêtre'] }, ' la FENETRE. '));
  assert.ok(!estJuste({ reponses: ['fenêtre'] }, ''));
  assert.ok(!estJuste({ reponses: ['10'] }, '100'));
  // Un mot dans un autre alphabet doit rester comparable.
  assert.ok(!estJuste({ reponses: ['мир'] }, 'дом'));
});

test('choix multiples : toutes les bonnes réponses, et elles seules', () => {
  const q = { options: [{ juste: true }, { juste: false }, { juste: true }] };
  assert.ok(estJuste(q, [2, 0]));
  assert.ok(!estJuste(q, [0]));
  assert.ok(!estJuste(q, [0, 1, 2]));
});

test('examen de 40 questions, test mélangé de 10, sans doublon', () => {
  assert.equal(new Set(composer('examen', BANQUE).map((q) => q.id)).size, 40);
  assert.equal(new Set(composer('melange', BANQUE).map((q) => q.id)).size, 10);
  assert.equal(composer('palais', BANQUE).length, 3);
});

test('révision : une réussite éloigne, un échec rapproche', () => {
  const t0 = new Date(2026, 11, 28, 10);
  assert.ok(joursAvant(undefined, 'difficile', t0) <= joursAvant(undefined, 'bien', t0));
  assert.ok(joursAvant(undefined, 'bien', t0) < joursAvant(undefined, 'facile', t0));
  let e = noter(undefined, 'bien', t0);
  assert.equal(typeof e.due, 'string');
  const premier = new Date(e.due) - t0;
  const t1 = new Date(e.due);
  e = noter(e, 'bien', t1);
  assert.ok(new Date(e.due) - t1 > premier);
  const t2 = new Date(e.due);
  assert.ok(joursAvant(e, 'rate', t2) < joursAvant(e, 'difficile', t2));
});

test('file du jour : échues, puis nouvelles dans la limite', () => {
  const auj = '2026-12-28';
  const etat = (id, n) => ({ id, due: new Date(`${ajouterJours(auj, n)}T20:00:00`).toISOString() });
  const cartes = Array.from({ length: 20 }, (_, i) => ({ id: `c${i}` }));
  const etats = [etat('c0', 0), etat('c1', -3), etat('c2', 1), etat('disparue', 0)];
  const f = aRevoir(cartes, etats, auj, 4).map((c) => c.id);
  assert.deepEqual(f.slice(0, 2), ['c1', 'c0']);
  assert.equal(f.length, 2 + 6);
  assert.ok(!f.includes('c2'));
  const p = prevoir(cartes, etats, auj);
  assert.deepEqual([p[0].n, p[1].n, p.length, p[0].d], [2, 1, 15, auj]);
  assert.equal(iso(new Date(2026, 0, 1, 0, 30)), '2026-01-01');
});

test('lot de cartes : contrôlé avant toute écriture', () => {
  const c = { question: 'Q', options: [{ texte: 'a', juste: true }, { texte: 'b', juste: false }], citation: 'passage', page: 'p. 1' };
  const lot = (x) => JSON.stringify({ titre: 'T', cartes: [x] });
  assert.equal(lireCartes(`Voici :\n\`\`\`json\n${lot(c)}\n\`\`\``).cartes[0].options.length, 2);
  assert.throws(() => lireCartes('bonjour'), /JSON/);
  assert.throws(() => lireCartes(lot({ ...c, citation: ' ' })), /carte 1 : aucune citation/);
  assert.throws(() => lireCartes(lot({ ...c, options: [{ texte: 'a' }, { texte: 'b' }] })), /aucune option juste/);
  assert.throws(() => lireCartes(lot({ ...c, options: undefined })), /ni options ni réponse/);
  assert.throws(() => lireCartes('{"titre":"T","cartes":[]}'), /aucune carte/);
  assert.match(demandeCartes(20), /20 questions/);
});

test('lot de fiches : sources, questions et identifiants contrôlés', () => {
  const lot = () => JSON.parse(readFileSync(new URL('./fiches-essai.json', import.meta.url)));
  const avec = (fn) => { const l = lot(); fn(l); return () => lireFiches(JSON.stringify(l)); };
  const F = avec(() => {})();
  assert.deepEqual(F.map((f) => f.id), ['essai-01', 'essai-02']);
  // Corriger une question ne change que son propre identifiant.
  const G = avec((l) => { l.fiches[0].questions[0].question += ' Bis.'; })();
  assert.notEqual(G[0].questions[0].id, F[0].questions[0].id);
  assert.equal(G[0].questions[1].id, F[0].questions[1].id);
  assert.throws(avec((l) => { l.fiches[1].passages = []; }), /fiche essai-02 : aucun passage source/);
  assert.throws(avec((l) => { l.fiches[0].passages[0].page = ''; }), /passage sans page/);
  assert.throws(avec((l) => { l.fiches[0].passages[0].citation = 'x'.repeat(251); }), /citation de plus de 250/);
  assert.throws(avec((l) => { l.fiches[0].questions.pop(); }), /au moins 3 questions/);
  assert.throws(avec((l) => { l.fiches[1].id = 'essai-01'; }), /identifiant en double/);
  assert.throws(avec((l) => { l.fiches[0].id = 'autre-01'; }), /doit commencer par « essai- »/);
  const banque = { palais: BANQUE.palais, ...Object.fromEntries(F.map((f) => [f.id, f.questions])) };
  const T = composer('livre:essai', banque);
  assert.equal(T.length, 6);
  assert.ok(T.every((q) => q.id.startsWith('f-essai-')));
});

test('histoire : une scène par donnée, dans l’ordre', () => {
  const D = lireDonnees('Mercure\n Vénus \n\nTerre');
  assert.deepEqual(D, ['Mercure', 'Vénus', 'Terre']);
  assert.deepEqual(lireDonnees('a, b;c'), ['a', 'b', 'c']);
  const lot = (S) => JSON.stringify({ titre: 'T', scenes: S.map((donnee) => ({ donnee, texte: 'x' })) });
  assert.equal(lireHistoire(lot(D), D).scenes.length, 3);
  assert.throws(() => lireHistoire(lot(['Vénus', 'Mercure', 'Terre']), D), /scène 1/);
  assert.throws(() => lireHistoire(lot(['Mercure']), D), /3 scènes attendues/);
  assert.match(demandeHistoire(D, 'borderline'), /mineurs/);
  assert.match(demandeHistoire(['dit "oui"'], 'serieux'), /dit \\"oui\\"/);
});

test('document lu dans l’app : passage, citations vérifiées, réponse coupée', () => {
  const parties = [{ nom: 'p. 1', texte: 'La mémoire se conso-\nlide pendant le som' }, { nom: 'p. 2', texte: 'meil, dit l’auteur. Un e\uFB03cace rappel aide.' }];
  const trouver = chercheur(parties);
  assert.equal(trouver('La mémoire se consolide pendant le sommeil'), 'p. 1');
  assert.equal(trouver("dit l'auteur. Un efficace rappel"), 'p. 2');
  assert.equal(trouver('La mémoire ne se consolide pas'), null);
  assert.equal(trouver('…'), null);
  assert.equal(jusquOu([{ texte: 'aaa' }, { texte: 'bbb' }, { texte: 'c' }], 0, 6), 1);
  const long = 'mot mot\n'.repeat(50);
  const L = decouper([{ nom: 'Ch. 1', texte: long }], 100);
  assert.ok(L.every((p) => p.texte.length <= 100));
  assert.equal(L.map((p) => p.texte).join(''), long);
  const c = (citation) => ({ question: 'Quand ?', reponses: ['la nuit'], citation, page: 'p. 99' });
  const lot = JSON.stringify({ titre: 'T', cartes: [c('La mémoire se consolide'), c('Phrase inventée de toutes pièces'), { question: 'x' }, c('dit l’auteur')] });
  const r = lireCartes(lot, { trouver, indulgent: true });
  assert.deepEqual([r.cartes.map((x) => x.page), r.ecartees], [['p. 1', 'p. 2'], 2]);
  assert.equal(lireCartes(lot.slice(0, -12), { trouver, indulgent: true }).cartes.length, 1);
  assert.throws(() => lireCartes(lot.slice(0, -12)), /JSON/);
  assert.throws(() => lireCartes(JSON.stringify({ cartes: [c('Phrase inventée ici')] }), { trouver, indulgent: true }), /aucune citation/);
  assert.match(demandeCartes(10, { titre: 'T', texte: 'corps' }), /<document>\ncorps/);
});

test('cartes-images : posées dans les deux sens, sans piège ni doublon', () => {
  const image = (i) => `data:image/png;base64,AAA${i}`;
  const lot = { titre: 'T', cartes: ['00', '00', '06', '12', '13'].map((valeur, i) => ({ image: image(i), valeur, mot: `M${i}` })) };
  const { cartes } = lireCartes(JSON.stringify(lot));
  const L = cartes.map((c, i) => ({ ...c, id: String(i), paquet: 'p' }));
  const enImages = poser(L[0], L, () => 0.1);
  assert.equal(enImages.options.length, 4);
  assert.equal(enImages.options.filter((o) => o.juste).length, 1);
  assert.ok(!enImages.options.some((o) => o.texte === 'M1'), 'une autre image du même nombre serait juste aussi');
  const enNombre = poser(L[2], L, () => 0.9);
  assert.ok(estJuste(enNombre, '6') && estJuste(enNombre, '06') && !estJuste(enNombre, '60'));
  assert.ok(poser(L[0], L.slice(0, 3), () => 0.1).reponses, 'trop peu d’images : pas de choix');
  const M = [...L, { ...L[0], id: 'x', valeur: '07' }];
  assert.ok(estJuste(poser(L[0], M, () => 0.9), '7') && estJuste(poser(L[0], M, () => 0.9), '00'));
  assert.throws(() => lireCartes(JSON.stringify({ titre: 'T', cartes: [{ image: 'https://x/y.png', valeur: '1' }] })), /image illisible/);
  assert.deepEqual(lireImages('{"images":[{"id":1,"valeur":18,"cacher":[[1,2,3,4],[5,5,1,1],"x"]},{"id":2,"valeur":""}]}').map((x) => [x.valeur, x.cacher.length]), [['18', 1]]);
  assert.match(demandeCartes(5), /Jamais sur la mise en page/);
});

test('prompt des livres : son exemple s’importe, sa liste de leçons est à jour, les lots se suivent', () => {
  const prompt = readFileSync(new URL('../docs/PROMPT-LIVRES.md', import.meta.url), 'utf8');
  const exemple = prompt.slice(prompt.indexOf('{\n  "livre"'), prompt.indexOf('\n}\nCet exemple') + 2);
  assert.equal(lireFiches(exemple).length, 1);
  const { lecons } = JSON.parse(readFileSync(new URL('../src/donnees/lecons.json', import.meta.url), 'utf8'));
  for (const l of lecons) assert.ok(prompt.includes(l.titre.replace('’', "'")), l.titre);
  const [f] = lireFiches(exemple.replaceAll('exemple-01', 'exemple-11'));
  assert.equal(f.ordre, 11);
});

test('jeux éclair : table complète et juste, quatre choix sans doublon, cartes à soi', () => {
  const table = JEUX.find((j) => j.id === 'table').cartes;
  const sons = { S: 0, Z: 0, T: 1, D: 1, N: 2, M: 3, R: 4, L: 5, CH: 6, J: 6, K: 7, G: 7, F: 8, V: 8, P: 9, B: 9 };
  assert.equal(table.length, 100);
  table.forEach((c, i) => assert.equal(c.sons.split(' ').map((x) => sons[x]).join(''), String(i).padStart(2, '0'), c.mot));
  assert.equal(new Set(table.map((c) => c.mot)).size, 100);
  const ids = JEUX.flatMap((j) => j.cartes.map((c) => c.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const j of JEUX) {
    for (const c of j.cartes) assert.ok(c.recto && c.verso && c.histoire, c.id);
    for (let n = 0; n < 30; n++) {
      for (const x of eclair(j, j.cartes)) {
        assert.equal(new Set(x.choix.map((o) => o.texte)).size, 4, x.id);
        assert.equal(x.choix.filter((o) => o.juste).length, 1, x.id);
      }
    }
  }
  // Sa propre version, ou le mot et l'image de son document, remplacent ceux de l'app.
  const mes = [{ statut: 'a_valider', valeur: '18', mot: 'DIVA', image: 'data:x' }, { statut: 'gardee', valeur: '18', mot: 'DAUPHIN', image: 'data:y' }];
  const L = tailler(table, { 'j-table-18': { histoire: 'La mienne' } }, mes);
  // Ses mots passent avant ; les nombres absents sont complétés et marqués.
  const c = L[18];
  assert.deepEqual([L.length, c.verso, c.histoire, !!c.propose], [100, 'DIVA ou DAUPHIN', 'La mienne', false]);
  assert.equal(L.filter((x) => x.propose).length, 99);
  assert.ok(estJuste(questionDeJeu(c), 'diva'));
  assert.ok(estJuste(questionDeJeu(JEUX[0].cartes[6]), 'ch j'));
});

test('exercices de méthode : données neuves, à toutes les difficultés', () => {
  for (const m of METHODES) {
    for (let n = m.debut; n <= m.max; n++) {
      const p = partie(m, n, ['07', '14', '42']);
      assert.equal(p.lignes.length, n, `${m.id} ${n}`);
      assert.equal(new Set(p.questions.map((l) => l.demande)).size, n, m.id);
      for (const l of p.questions) assert.ok(bonne(l, l.reponse) && !bonne(l, ''), `${m.id} ${l.reponse}`);
    }
  }
  // Avec son système, on ne tire que des paires qu'on sait coder.
  for (const l of partie(METHODES[0], 10, ['07', '14']).lignes) assert.ok(['07', '14'].includes(l.reponse));
  assert.equal(niveau(METHODES[0]), 2);
  assert.equal(niveau(METHODES[0], { juste: 3, total: 3 }), 4);
  assert.equal(niveau(METHODES[0], { juste: 1, total: 3 }), 2);
});

test('learnings et questions à soi : lus, ou refusés en entier', () => {
  const l = { type: 'learning', id: 'rois', titre: 'Rois', etapes: [{ nom: 'Louis XV', dates: [{ quand: 'Début', annee: '1715', saynete: 'x' }] }] };
  assert.equal(lireLearning(JSON.stringify(l)).etapes[0].lieu, 'Lieu 1');
  assert.deepEqual([paires('1715'), paires('800')], [['17', '15'], ['08', '00']]);
  for (const faux of [{}, { ...l, id: '../x' }, { ...l, etapes: [] }, { ...l, etapes: [{ nom: 'a', dates: [{ annee: 'mille' }] }] }]) assert.throws(() => lireLearning(JSON.stringify(faux)));
  const q = lireCartes(JSON.stringify({ titre: 'T', questions: [{ question: 'Qui ?', reponses: ['moi'] }] }));
  assert.equal(q.cartes[0].citation, '');
});

test('une leçon se range par méthode, quel que soit son livre', () => {
  assert.equal(notionDe({ titre: 'Le palais de la mémoire' }), 'palais');
  assert.equal(notionDe({ titre: 'La répétition espacée' }), 'reviser');
  assert.equal(notionDe({ titre: 'Le Major System' }), 'chiffres');
  assert.equal(notionDe({ titre: 'Retenir un prénom' }), 'noms');
  assert.equal(notionDe({ titre: 'Introduction', principe: 'Le sommeil consolide.' }), 'reviser');
  assert.equal(notionDe({ titre: 'Introduction' }), 'autres');
});

test('plusieurs learnings dans un seul fichier', () => {
  const l = { type: 'learning', id: 'a', titre: 'A', etapes: [{ nom: 'x' }] };
  const tout = (L) => JSON.stringify({ type: 'learnings', learnings: L });
  assert.deepEqual(lireLearnings(tout([l, { ...l, id: 'b' }])).map((x) => x.id), ['a', 'b']);
  assert.equal(lireLearnings(JSON.stringify(l)).length, 1);
  for (const faux of [[], [l, l], [l, { ...l, id: '../x' }]]) assert.throws(() => lireLearnings(tout(faux)));
});

test('un learning se range par domaine', () => {
  assert.equal(domaineDe({ id: 'valois', titre: 'Valois (1328 à 1589)' }), 'histoire');
  assert.equal(domaineDe({ id: 'livre-sommets', titre: 'Martinez : les 7 sommets des continents' }), 'geographie');
  assert.equal(domaineDe({ id: 'livre-pi', titre: 'Martinez : Pi' }), 'nombres');
  assert.equal(domaineDe({ id: 'livre-nobel', titre: 'Les Prix Nobel français de littérature' }), 'culture');
  assert.equal(domaineDe({ id: 'x', titre: 'Divers', domaine: 'Géographie' }), 'geographie');
});

test('la date de chargement se lit dans l’identifiant', () => {
  const t = Date.UTC(2026, 11, 29, 12);
  assert.equal(heureDe(`${t.toString(36)}-abc`), t);
  assert.equal(heureDe('essai-01'), 0);
  assert.equal(chargeLe(0), 'date de chargement inconnue');
});
