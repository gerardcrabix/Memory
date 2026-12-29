// Parcours complet dans Chromium, sur le build de production (npm run build
// d'abord). CAPTURES=dossier pour garder des images.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { illisibles, ouvrirTout } from './lisible.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const json = (f) => JSON.parse(readFileSync(new URL(`../src/donnees/${f}.json`, import.meta.url)));
const BANQUE = Object.values(json('questions')).flat();
const { lecons } = json('lecons');
const serveur = await preview({ preview: { port: 4179, strictPort: true } });
const URL_APP = 'http://localhost:4179/';
const nav = await chromium.launch();
const dossier = process.env.CAPTURES;
const erreurs = [];
async function ouvrir(options = {}) {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', timezoneId: 'Europe/Paris', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...options });
  c.setDefaultTimeout(6000);
  const p = await c.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  await p.goto(URL_APP);
  return { c, p };
}
const cap = (p, nom) => dossier && p.screenshot({ path: `${dossier}/${nom}.png`, fullPage: true });
const bouton = (p, name) => p.getByRole('button', { name, exact: true });
const aller = async (p, route) => {
  await p.evaluate((r) => { location.hash = `#/${r}`; }, route);
  await p.locator('main').waitFor();
};
async function repondre(p, juste) {
  const cacher = bouton(p, 'C’est mémorisé, cacher');
  await p.locator('.question, .memoriser').first().waitFor();
  if (await cacher.isVisible()) await cacher.click();
  const titre = await p.locator('.question h2').textContent();
  const q = BANQUE.find((x) => x.question === titre);
  assert.ok(q, titre);
  if (q.options) await p.locator('.option', { hasText: q.options.find((o) => o.juste === juste).texte }).first().click();
  else await p.locator('.reponse input').fill(juste ? q.reponses[0] : 'zzz');
  await p.locator('.question > button.plein').click();
  return q;
}

try {
  const { c, p } = await ouvrir();
  await p.getByText('Rien à revoir aujourd’hui').waitFor();
  await cap(p, 'accueil-vide');

  // Théorie : chaque leçon s'ouvre, sans question notée.
  await p.getByRole('link', { name: 'Théorie' }).click();
  await cap(p, 'theorie');
  // Par méthode d'abord : les leçons sont rangées par notion, tous livres confondus.
  await p.getByRole('button', { name: /^2\. Réviser au bon moment/ }).click();
  await p.getByRole('link', { name: 'Pourquoi on oublie' }).waitFor();
  await bouton(p, 'Par livre').click();
  await p.getByRole('link', { name: 'Pourquoi on oublie' }).click();
  await bouton(p, 'Retirer les révisions').click();
  assert.equal(await p.getByText('Avec trois révisions').count(), 0);
  await bouton(p, 'J’ai lu cette leçon').click();
  await bouton(p, 'Marquer non lue').waitFor();
  for (const l of lecons) {
    await aller(p, `theorie/${l.id}`);
    await p.getByRole('heading', { level: 1, name: l.titre }).waitFor();
    assert.equal(await p.locator('.question').count(), 0, l.id);
  }

  // Formation : un test, indépendant des leçons ; les erreurs vont en révision.
  await aller(p, 'formation');
  await cap(p, 'formation');
  await p.getByRole('link', { name: /Le système majeur/ }).click();
  await repondre(p, true);
  await p.getByText('Juste', { exact: true }).waitFor();
  await bouton(p, 'Question suivante').click();
  const ratee = await repondre(p, false);
  await cap(p, 'correction');
  await bouton(p, 'Question suivante').click();
  await repondre(p, true);
  await bouton(p, 'Voir le résultat').click();
  await p.getByText('2 sur 3').waitFor();
  await p.getByText(ratee.question).waitFor();
  await aller(p, 'formation/examen');
  for (let i = 0; i < 40; i++) await repondre(p, i >= 5);
  await p.getByText('Examen réussi : il fallait 35.').waitFor();
  await cap(p, 'examen');

  // Méthodes : des données neuves, encodées, cachées puis restituées.
  const j = await ouvrir();
  await aller(j.p, 'formation');
  await j.p.getByRole('link', { name: /Une liste dans l’ordre/ }).click();
  await bouton(j.p, 'Commencer').click();
  const objets = (await j.p.locator('.encoder strong').allTextContents()).map((x) => x.replace(/^\d+\. /, ''));
  assert.equal(objets.length, 5);
  await cap(j.p, 'methode-encoder');
  await bouton(j.p, 'Cacher et me tester').click();
  assert.equal(await j.p.getByText(objets[1]).count(), 0);
  for (let i = 0; i < 5; i++) await j.p.getByLabel(`Objet n° ${i + 1}`).fill(objets[i]);
  await bouton(j.p, 'Corriger').click();
  await j.p.getByText('5 sur 5').waitFor();
  await cap(j.p, 'methode-resultat');
  await bouton(j.p, 'Nouvelle série').click();
  assert.equal(await j.p.locator('.encoder').count(), 6);
  await aller(j.p, 'methodes/nombres');
  await bouton(j.p, 'Commencer').click();
  const long = (await j.p.locator('.nombre-long').textContent()).replace(/\s/g, '');
  assert.match(long, /^\d{4}$/);
  await cap(j.p, 'methode-nombre');
  await bouton(j.p, 'Cacher et me tester').click();
  await j.p.getByLabel('Paire 1').fill(long.slice(0, 2));
  await j.p.getByLabel('Paire 2').fill('x');
  await bouton(j.p, 'Corriger').click();
  await j.p.getByText('1 sur 2').waitFor();

  // Référentiel : 100 mots proposés, puis les siens passent devant.
  await j.p.getByRole('link', { name: 'Référentiel' }).click();
  await j.p.getByText('Aucun mot à vous pour l’instant').waitFor();
  const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const systeme = { titre: 'Mon système', cartes: ['01', '02', '03', '04', '05'].map((valeur) => ({ valeur, mot: `MOT${valeur}`, image })) };
  await j.p.locator('#systeme').setInputFiles({ name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(systeme)) });
  await j.p.getByText('5 nombres avec vos mots, 95 complétés').waitFor();
  await j.p.getByText('MOT03').waitFor();
  await cap(j.p, 'referentiel');

  // Learnings : charger, lire une saynète, se tester sur le palais.
  await j.p.getByRole('link', { name: 'Learnings' }).click();
  const rois = { type: 'learning', id: 'essai', titre: 'Deux rois', etapes: [{ nom: 'Louis XIV', lieu: 'Le canapé', dates: [{ quand: 'Fin du règne', annee: '1715', saynete: 'Un tank écrase la télé.' }] }] };
  await j.p.locator('#learning').setInputFiles({ name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(rois)) });
  await j.p.getByRole('link', { name: /Deux rois/ }).click();
  await j.p.locator('.dessin figcaption', { hasText: '17' }).first().waitFor();
  await j.p.getByText('Un tank écrase la télé.').waitFor();
  await cap(j.p, 'learning');
  await bouton(j.p, 'Cacher et me tester').click();
  await j.p.getByLabel('Lieu 1, Le canapé : qui ou quoi ?').fill('louis XIV');
  await j.p.getByLabel('Louis XIV, fin du règne').fill('1700');
  await bouton(j.p, 'Corriger').click();
  await j.p.getByText('1 sur 2').waitFor();

  // Questions à soi, sans citation.
  await j.p.getByRole('link', { name: 'Questions' }).click();
  await j.p.locator('#questions').setInputFiles({ name: 'q.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ titre: 'Mon défi', questions: [{ question: 'Qui règne en 1700 ?', reponses: ['Louis XIV'] }] })) });
  await j.p.getByRole('heading', { name: 'Mon défi' }).waitFor();
  await cap(j.p, 'questions-document');
  await j.c.close();

  // Documents : lot refusé, puis accepté, validé et révisé.
  await aller(p, 'documents');
  await bouton(p, 'Copier la demande').click();
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Prépare 20 questions/);
  const zone = p.getByLabel('Collez ici la réponse de Claude');
  await zone.fill('{"titre":"x","cartes":[{"question":"q"}]}');
  await bouton(p, 'Ajouter les cartes').click();
  await p.getByText(/Rien n'a été ajouté : carte 1/).waitFor();
  const cartes = [
    { question: 'Quel est le but de toute association politique ?', reponses: ['la conservation des droits naturels'], explication: 'Elle ouvre l’article 2.', citation: 'Le but de toute association politique est la conservation des droits naturels et imprescriptibles de l’Homme.', page: 'Article 2' },
    { question: 'Lesquels de ces droits figurent à l’article 2 ?', options: [{ texte: 'La liberté', juste: true }, { texte: 'L’égalité', juste: false }, { texte: 'La sûreté', juste: true }], explication: '', citation: 'Ces droits sont la liberté, la propriété, la sûreté, et la résistance à l’oppression.', page: 'Article 2' },
  ];
  await zone.fill(JSON.stringify({ titre: 'Déclaration des droits de l’Homme', auteur: '1789', cartes }));
  await bouton(p, 'Ajouter les cartes').click();
  await p.getByText('Comparez chaque citation').waitFor();
  await cap(p, 'valider');
  await bouton(p, 'Garder les 2 cartes').click();
  await p.getByRole('heading', { name: /En révision/ }).waitFor();
  await aller(p, '');
  await p.getByText('2 cartes à revoir').waitFor();
  await p.locator('.previsions').waitFor();
  await cap(p, 'accueil');
  await p.getByRole('link', { name: 'Commencer la révision' }).click();
  for (let i = 0; i < 2; i++) {
    await p.getByText(`Carte ${i + 1} sur 2`).waitFor();
    if (await p.locator('.reponse').isVisible()) {
      await p.locator('.reponse input').fill('conserver les droits naturels');
      await bouton(p, 'Vérifier').click();
      await bouton(p, 'Ma réponse était juste').click();
    } else {
      await p.getByText('Plusieurs réponses à trouver.').waitFor();
      await p.locator('.option', { hasText: 'La liberté' }).click();
      await p.locator('.option', { hasText: 'La sûreté' }).click();
      await bouton(p, 'Vérifier').click();
    }
    await cap(p, 'revision');
    await p.locator('.notes button', { hasText: 'Bien' }).click();
  }
  await p.getByText('2 cartes revues').waitFor();

  // Histoires : ton Borderline réservé aux majeurs, scènes, puis test.
  await aller(p, 'histoires');
  await p.getByLabel(/Données à retenir/).fill('3412\nMercure');
  await p.getByRole('button', { name: /^Borderline/ }).click();
  assert.ok(await bouton(p, 'Créer 2 scènes').isDisabled());
  await cap(p, 'histoire-nouvelle');
  await p.getByLabel('J’ai 18 ans ou plus').check();
  await bouton(p, 'Créer 2 scènes').click();
  await p.getByLabel('Collez ici la réponse de Claude').fill(JSON.stringify({ titre: 'Le trident et le thermomètre', scenes: [{ donnee: '3412', texte: 'Un trident transperce un trèfle, qui brûle sur une bougie et tombe sur un cygne.' }, { donnee: 'Mercure', texte: 'Le cygne avale un vieux thermomètre, qui éclate.' }] }));
  await bouton(p, 'Utiliser cette histoire').click();
  await p.getByRole('heading', { name: 'Le trident et le thermomètre' }).waitFor();
  await cap(p, 'histoire');
  await bouton(p, 'Cacher et me tester').click();
  assert.equal(await p.getByText('1. 3412').count(), 0);
  await p.getByLabel('Donnée 1').fill('3412');
  await p.getByLabel('Donnée 2').fill('Vénus');
  await bouton(p, 'Corriger').click();
  await p.getByText('1 sur 2').waitFor();

  // Fiches d'un livre : lot refusé, puis importé, lu et testé.
  await aller(p, 'reglages');
  await p.locator('#fiches').setInputFiles({ name: 'faux.json', mimeType: 'application/json', buffer: Buffer.from('{"livre":{}}') });
  await p.getByText(/Rien n'a été ajouté : faux.json/).waitFor();
  await p.locator('#fiches').setInputFiles(new URL('./fiches-essai.json', import.meta.url).pathname);
  await p.getByText('2 fiches ajoutées').waitFor();
  await cap(p, 'fiches');
  await aller(p, 'theorie');
  await bouton(p, 'Par livre').click();
  await p.getByRole('button', { name: /^Livre d'essai/ }).click();
  await p.getByRole('link', { name: /La table du petit-déjeuner/ }).click();
  await p.getByRole('heading', { name: 'Exemple : trois capitales' }).waitFor();
  await p.getByText('Chaque place de la table garde une idée.').waitFor();
  await cap(p, 'fiche-livre');
  await aller(p, 'formation/livre:essai');
  await p.getByText('Question 1 sur 6').waitFor();

  // Retirer demande confirmation ; Annuler ne touche à rien.
  await aller(p, 'reglages');
  await bouton(p, "Retirer Livre d'essai (fictif)").click();
  await p.locator('.confirmer').getByRole('button', { name: 'Annuler' }).click();
  await bouton(p, "Retirer Livre d'essai (fictif)").waitFor();
  await p.locator('.confirmer').waitFor({ state: 'detached' });

  // Réglages : image remplacée, sauvegarde remise sur un appareil neuf.
  await aller(p, 'reglages');
  await p.getByRole('button', { name: /Mes images de chiffres/ }).click();
  await p.locator('#i-9').fill('ballon à ficelle');
  await bouton(p, 'Enregistrer').click();
  await p.getByText('Images enregistrées').waitFor();
  const [dl] = await Promise.all([p.waitForEvent('download'), bouton(p, 'Tout exporter (JSON)').click()]);
  const fichier = await dl.path();
  await p.reload();
  await aller(p, 'theorie/chiffres');
  await p.getByText('ballon à ficelle').first().waitFor();
  const neuf = await ouvrir();
  await aller(neuf.p, 'reglages');
  await neuf.p.locator('#restaurer').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await neuf.p.getByText(/Rien n'a été modifié/).waitFor();
  await neuf.p.locator('#restaurer').setInputFiles(fichier);
  await bouton(neuf.p, 'Remettre').click();
  await neuf.p.getByText('Sauvegarde restaurée').waitFor();
  await aller(neuf.p, 'histoires');
  await neuf.p.getByText('Le trident et le thermomètre').waitFor();
  await neuf.c.close();

  // Les jeux de la table : chaque bouton répond, puis on revient.
  await aller(p, 'jeux/table');
  await bouton(p, '1. Apprendre les histoires').click();
  await bouton(p, 'Retourner la carte').click();
  await bouton(p, 'Je savais').click();
  await p.locator('button.retour').click();
  await bouton(p, '2. Jeu éclair').click();
  await p.getByText('1 sur 20').waitFor();
  await p.locator('button.retour').click();
  await bouton(p, '2. Jeu éclair').waitFor();

  // Lisible partout : petit téléphone, grand écran, thème sombre.
  const id = await p.evaluate(() => new Promise((ok) => { const o = indexedDB.open('cajac-memoire'); o.onsuccess = () => { const t = o.result.transaction(['paquets', 'histoires']); const R = []; for (const s of ['paquets', 'histoires']) t.objectStore(s).getAllKeys().onsuccess = (e) => R.push(e.target.result[0]); t.oncomplete = () => { o.result.close(); ok(R); }; }; }));
  const routes = ['', 'theorie', ...lecons.map((l) => `theorie/${l.id}`), 'formation', 'formation/palais', 'formation/dominic', 'theorie/essai-01', 'formation/essai-01', 'jeux/table', 'referentiel', 'learnings', 'methodes/nombres', 'methodes/dates', 'documents', `documents/${id[0]}`, 'histoires', `histoires/${id[1]}`, 'reglages'];
  await Promise.all([[320, 'light'], [390, 'dark'], [1280, 'light']].map(async ([width, colorScheme]) => {
    const v = await c.newPage();
    v.on('pageerror', (e) => erreurs.push(e.message));
    await v.setViewportSize({ width, height: 844 });
    await v.emulateMedia({ colorScheme });
    await v.goto(URL_APP);
    for (const r of routes) {
      await aller(v, r);
      await v.waitForTimeout(60);
      await ouvrirTout(v);
      const { textes, defauts } = await illisibles(v);
      assert.ok(textes > 3, `${r} : page vide`);
      assert.deepEqual(defauts, [], `${r || 'accueil'} en ${width}`);
      assert.ok(await v.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${r} déborde en ${width}`);
      if (['', 'theorie/chiffres', 'reglages', 'formation'].includes(r)) await cap(v, `${r.replace('/', '-') || 'accueil'}-${width}`);
    }
    await v.close();
  }));

  // Hors ligne, après une première visite.
  await p.evaluate(() => navigator.serviceWorker.getRegistration());
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  await c.setOffline(true);
  await p.reload();
  await p.getByRole('link', { name: 'Théorie', exact: true }).waitFor();
  assert.deepEqual(erreurs, []);
  console.log('Parcours : OK');
} catch (e) {
  console.log('Erreurs de page :', erreurs);
  throw e;
} finally {
  await nav.close();
  await serveur.close();
}
process.exit(0);
