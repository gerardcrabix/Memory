// Lecture de vrais fichiers dans Chromium, sur le build de production, puis
// demande directe à un faux Claude. npm run build d'abord.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { epub, pdf } from './fichiers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const serveur = await preview({ preview: { port: 4181, strictPort: true } });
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
      const f = async (texte, { onText, signal }) => {
        window.demandes.push(texte);
        const r = reponses.shift();
        if (r === 'attendre') return new Promise((_, ko) => signal.addEventListener('abort', () => ko({ code: 'cancelled' })));
        if (r.code) throw r;
        onText({ text: r.text });
        return r;
      };
      window.claude = { use: async (n) => (n === 'sample' ? f : null) };
    }, claude);
  }
  await p.goto('http://localhost:4181/#/documents');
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
  await p.getByText('3 pages avec du texte').waitFor();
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
    ['scan.pdf', pdf([[], []]), /images scannées/],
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
