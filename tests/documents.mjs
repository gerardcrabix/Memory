// Lecture de vrais fichiers dans Chromium, sur le build de production, puis
// demande directe à un faux Claude. npm run build d'abord.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { epub, pdf } from './fichiers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const serveur = await preview({ preview: { port: 4183, strictPort: true } });
const nav = await chromium.launch();
const erreurs = [];
const PAGES = [['La m\xe9moire se consolide pendant le som-', 'meil, surtout la nuit.'], ['Le rappel actif aide davantage que la relecture.'], ['Une troisi\xe8me page sans rapport.']];
const question = (q, citation) => ({ question: q, options: [{ texte: 'Juste', juste: true }, { texte: 'Faux', juste: false }], explication: 'e', citation, page: 'p. 77' });

async function ouvrir(claude) {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', permissions: ['clipboard-read', 'clipboard-write'] });
  c.setDefaultTimeout(8000);
  const p = await c.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  if (claude) {
    await p.addInitScript((reponses) => {
      window.demandes = [];
      const f = async (texte, { onText, signal, images }) => {
        window.demandes.push(texte);
        window.nbImages = images?.length;
        const r = reponses.shift();
        if (r === 'attendre') return new Promise((_, ko) => signal.addEventListener('abort', () => ko({ code: 'cancelled' })));
        if (r.code) throw r;
        onText?.({ text: r.text });
        return r;
      };
      f.limits = async () => ({ images: { maxCount: 4 } });
      window.claude = { use: async (n) => (n === 'sample' ? f : null) };
    }, claude);
  }
  await p.goto('http://localhost:4183/#/documents');
  return p;
}
const charger = (p, name, buffer, mimeType = '') => p.locator('#document').setInputFiles({ name, buffer, mimeType });
const bouton = (p, name) => p.getByRole('button', { name, exact: true });
try {
  // Demande directe : passage choisi, citations contrôlées, page retrouvée.
  const lot = { titre: 'x', cartes: [question('Quand la mémoire se consolide-t-elle ?', 'La mémoire se consolide pendant le sommeil'), question('Inventée ?', 'Cette phrase n’existe pas dans le fichier'), question('Que vaut le rappel actif ?', 'Le rappel actif aide davantage')] };
  const p = await ouvrir([{ code: 'rate_limited' }, 'attendre', { text: JSON.stringify(lot) }]);
  await bouton(p, 'Créer 20 questions').waitFor();
  assert.ok(await bouton(p, 'Créer 20 questions').isDisabled());
  await charger(p, 'cours_memoire.pdf', pdf(PAGES), 'application/pdf');
  await p.getByText('3 pages').waitFor();
  await p.getByRole('button', { name: /^Le texte/ }).click();
  await p.getByText('cours memoire', { exact: true }).waitFor();
  await p.locator('.etendue select').nth(1).selectOption('1');
  if (process.env.CAPTURES) await p.screenshot({ path: `${process.env.CAPTURES}/document.png`, fullPage: true });
  await bouton(p, 'Créer 20 questions').click();
  await p.getByText(/limite d’utilisation/).waitFor();
  await bouton(p, 'Créer 20 questions').click();
  await bouton(p, 'Arrêter').click();
  await bouton(p, 'Créer 20 questions').click();
  await p.getByText('2 cartes à valider, 1 écartée').waitFor();
  await p.getByText('(p. 1)').waitFor();
  await p.getByText('(p. 2)').waitFor();
  assert.equal(await p.getByText('Inventée ?').count(), 0);
  const envoi = (await p.evaluate(() => window.demandes))[0];
  assert.match(envoi, /\[p\. 2\]\nLe rappel actif/);
  assert.doesNotMatch(envoi, /troisième page/);

  // Images : découpées, lues par Claude, réponse cachée, puis posées dans les deux sens.
  const vues = [['11', 'TT'], ['12', 'THON'], ['13', 'DAME'], ['14', 'TRAIN']].map(([valeur, mot], i) => ({ id: i + 1, valeur, mot, explication: 'code', cacher: i ? [] : [[0, 0, 100, 100]] }));
  const im = await ouvrir([{ text: JSON.stringify({ images: [...vues, { id: 99, valeur: '5', cacher: [] }] }) }]);
  await charger(im, 'major.pdf', pdf([['TT', '[image]'], ['THON', '[image]'], ['DAME', '[image]'], ['TRAIN', '[image]'], ['fin']]), 'application/pdf');
  await bouton(im, 'Créer les cartes-images').click();
  await im.getByText('4 cartes à valider').waitFor();
  assert.equal(await im.evaluate(() => window.nbImages), 4);
  // Première image cachée : rouge et bleu se fondent. Deuxième intacte.
  const bords = await im.locator('.vignette').evaluateAll((L) => L.map((x) => { const c = document.createElement('canvas'); c.width = x.naturalWidth; c.height = x.naturalHeight; const t = c.getContext('2d'); t.drawImage(x, 0, 0); return [...t.getImageData(c.width / 2 - 20, 50, 1, 1).data].slice(0, 3); }));
  const vue = Object.fromEntries((await im.locator('.validations strong').allTextContents()).map((t, i) => [t, bords[i]]));
  assert.ok(vue['11 : TT'][2] > 60, String(vue['11 : TT']));
  assert.ok(vue['12 : THON'][0] > 200 && vue['12 : THON'][2] < 40, String(vue['12 : THON']));
  await bouton(im, 'Garder les 4 cartes').click();
  const sens = new Set();
  for (let tour = 0; tour < 8 && sens.size < 2; tour++) {
    await im.getByRole('link', { name: 'Me tester', exact: true }).click();
    for (let i = 0; i < 4; i++) {
      await im.getByText(`Question ${i + 1} sur 4`).waitFor();
      const enonce = await im.locator('.question h2').textContent();
      const n = enonce.match(/le (\d+)/)?.[1];
      sens.add(n ? 'image' : 'nombre');
      if (n) {
        assert.equal(await im.locator('.option img').count(), 4);
        await im.locator('.option', { has: im.getByAltText(vues.find((x) => x.valeur === n).mot) }).click();
        await bouton(im, 'Vérifier').click();
        await im.getByText('Juste', { exact: true }).waitFor();
      } else {
        await im.locator('.grande').waitFor();
        await im.locator('.reponse input').fill('0');
        await bouton(im, 'Vérifier').click();
        await im.getByText(/La réponse : 1/).waitFor();
      }
      await im.getByRole('button', { name: /Question suivante|Voir le résultat/ }).click();
    }
    await im.getByRole('link', { name: 'Retour au document' }).click();
  }
  assert.equal(sens.size, 2);

  // Un jeu de cartes prêt s'ajoute depuis Documents comme depuis Réglages.
  const image = `data:image/png;base64,${Buffer.from('x').toString('base64')}`;
  const jeu = { name: 'jeu.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ titre: 'Mon jeu', cartes: [{ image, valeur: '18', mot: 'DAUPHIN' }] })) };
  const j = await ouvrir([]);
  await j.getByText('jeu de cartes déjà prêt (.json)').waitFor();
  await j.locator('#document').setInputFiles(jeu);
  await j.getByText('18 : DAUPHIN').waitFor();
  await j.goto(j.url().replace(/#.*/, '#/reglages'));
  await j.locator('#fiches').setInputFiles(jeu);
  await j.getByRole('heading', { name: 'Mon jeu' }).waitFor();
  await j.goto(j.url().replace(/#.*/, '#/documents'));
  await j.getByRole('button', { name: /Ajouter un document/ }).click();
  await j.locator('#document').setInputFiles(new URL('./fiches-essai.json', import.meta.url).pathname);
  await j.getByText(/contient des fiches de livre/).waitFor();

  // Sans accès direct : la demande copiée contient le texte de l'EPUB.
  const q = await ouvrir();
  await charger(q, 'livre.epub', epub([['Un', 'Premier chapitre du livre, à propos de l’attention.'], ['Deux', 'Second chapitre du livre, à propos du sommeil.']]));
  await q.getByText('Livre fictif', { exact: true }).waitFor();
  await q.locator('.etendue select').nth(0).selectOption('1');
  await bouton(q, 'Copier la demande').click();
  await q.getByText('Demande copiée').waitFor();
  const copie = await q.evaluate(() => navigator.clipboard.readText());
  assert.match(copie, /\[2\. Deux\]\nDeux\nSecond chapitre/);
  assert.doesNotMatch(copie, /Premier chapitre/);

  // Fichiers illisibles : une raison, jamais un écran vide.
  for (const [nom, octets, raison] of [
    ['scan.pdf', pdf([[], []]), /lecture des images demande Claude/],
    ['abime.pdf', Buffer.from('%PDF-1.4 rien'), /abîmé/],
    ['verrou.epub', epub([['Un', 'Texte chiffré du livre']], { verrou: true }), /DRM/],
    ['faux.epub', epub([]).subarray(0, 60), /abîmé/],
    ['photo.jpg', Buffer.from([255, 216, 255, 224]), /seuls les fichiers PDF, EPUB et texte/],
  ]) {
    await charger(q, nom, octets);
    await q.getByText(raison).waitFor();
  }
  await charger(q, 'notes.txt', Buffer.from('Un texte simple en français, assez long pour être appris par cœur.'), 'text/plain');
  await q.getByText('66 caractères').waitFor();
  assert.deepEqual(erreurs, []);
  console.log('Documents : OK');
} finally {
  await nav.close();
  await serveur.close();
}
