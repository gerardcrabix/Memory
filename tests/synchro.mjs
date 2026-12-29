// Synchronisation de bout en bout : deux comptes, plusieurs appareils, le vrai
// schéma dans un Postgres embarqué. Connexion et passerelle REST sont imitées.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, preview } from 'vite';
import { ALICE, BRUNO, INTRUS, ouvrirBase } from './postgres.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { db, comme } = await ouvrirBase();
const COMPTES = { 'alice@exemple.fr': ALICE, 'bruno@exemple.fr': BRUNO, 'intrus@exemple.fr': INTRUS };
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
let panne = false;
const passerelle = createServer(async (q, r) => {
  const rendre = (code, corps) => {
    r.writeHead(code, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, prefer, x-client-info, accept-profile, content-profile, x-supabase-api-version, range, range-unit, x-retry-count', 'access-control-allow-methods': '*', 'content-type': 'application/json' });
    r.end(corps === undefined ? undefined : JSON.stringify(corps));
  };
  if (q.method === 'OPTIONS') return rendre(204);
  if (panne) return rendre(500, { message: 'panne' });
  let brut = '';
  for await (const m of q) brut += m;
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/auth/v1/token') {
    const { email, password } = JSON.parse(brut);
    if (!COMPTES[email] || password !== 'bon') return rendre(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    const id = COMPTES[email];
    return rendre(200, { access_token: `${b64({ alg: 'none' })}.${b64({ sub: id, exp: 4e9 })}.x`, token_type: 'bearer', expires_in: 1e8, expires_at: 4e9, refresh_token: 'r', user: { id, email, aud: 'authenticated' } });
  }
  if (u.pathname.startsWith('/auth/')) return rendre(204);
  const jeton = q.headers.authorization?.split('.')[1];
  const uid = jeton && JSON.parse(Buffer.from(jeton, 'base64url')).sub;
  try {
    const lignes = await comme(uid, async (tx) => {
      if (u.pathname === '/rest/v1/memoire_membres') return (await tx.query('select user_id, admin from memoire_membres')).rows;
      if (u.pathname === '/rest/v1/memoire_fiches') {
        if (q.method === 'POST') {
          for (const l of JSON.parse(brut)) await tx.query('insert into memoire_fiches (id, contenu, supprime) values ($1, $2, $3) on conflict (id) do update set contenu = excluded.contenu, supprime = excluded.supprime', [l.id, JSON.stringify(l.contenu), l.supprime]);
          return undefined;
        }
        return (await tx.query('select id, contenu, supprime, modifie_le from memoire_fiches where modifie_le >= $1 order by modifie_le, id', [u.searchParams.get('modifie_le')?.replace('gte.', '') ?? '1970-01-01'])).rows;
      }
      assert.equal(u.pathname, '/rest/v1/memoire_objets');
      if (q.method === 'POST') {
        assert.equal(u.searchParams.get('on_conflict'), 'user_id,magasin,id');
        const out = [];
        for (const l of JSON.parse(brut)) out.push(...(await tx.query('insert into memoire_objets (user_id, magasin, id, contenu, supprime) values ($1, $2, $3, $4, $5) on conflict (user_id, magasin, id) do update set contenu = excluded.contenu, supprime = excluded.supprime returning magasin, id, modifie_le', [l.user_id, l.magasin, l.id, l.contenu === null ? null : JSON.stringify(l.contenu), l.supprime])).rows);
        return out;
      }
      const depuis = u.searchParams.get('modifie_le')?.replace('gte.', '') ?? '1970-01-01';
      return (await tx.query('select magasin, id, contenu, supprime, modifie_le from memoire_objets where modifie_le >= $1 order by modifie_le, magasin, id limit $2 offset $3', [depuis, Number(u.searchParams.get('limit')), Number(u.searchParams.get('offset') ?? 0)])).rows;
    });
    rendre(200, lignes);
  } catch (e) {
    rendre(e.code === '42501' ? 403 : 500, { code: e.code, message: e.message });
  }
}).listen(4181);

const outDir = join(tmpdir(), 'memoire-synchro');
Object.assign(process.env, { VITE_SUPABASE_URL: 'http://localhost:4181', VITE_SUPABASE_CLE: 'sb_publishable_essai' });
await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } });
const serveur = await preview({ build: { outDir }, preview: { port: 4180, strictPort: true } });
const nav = await chromium.launch();
const erreurs = [];
async function appareil() {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
  c.setDefaultTimeout(8000);
  const p = await c.newPage();
  p.on('pageerror', (e) => erreurs.push(e.message));
  await p.goto('http://localhost:4180/');
  return p;
}
const aller = (p, r) => p.evaluate((x) => { location.hash = `#/${x}`; }, r);
const bouton = (p, name) => p.getByRole('button', { name, exact: true });
async function connecter(p, qui, mdp = 'bon') {
  await aller(p, 'reglages');
  await p.locator('#n-email').fill(`${qui}@exemple.fr`);
  await p.locator('#n-mdp').fill(mdp);
  await bouton(p, 'Se connecter').click();
}
const aJour = (p) => p.getByText(/^À jour, le/).waitFor();
async function pousser(p) {
  await aller(p, 'reglages');
  await bouton(p, 'Synchroniser').click();
  await p.getByText('Synchronisation en cours…').waitFor({ state: 'detached' });
  await aJour(p);
}
async function histoire(p, titre) {
  await aller(p, 'histoires');
  const t = p.getByLabel('Titre, facultatif');
  await p.getByRole('heading', { level: 1, name: 'Histoires' }).waitFor();
  if (!(await t.isVisible())) await p.getByRole('button', { name: /Nouvelle histoire/ }).click();
  await t.fill(titre);
  await p.getByLabel(/Données à retenir/).fill('a\nb');
  await bouton(p, 'Créer 2 scènes').click();
  await p.getByRole('heading', { level: 1, name: titre }).waitFor();
}
const voit = async (p, titre, oui = true) => {
  await aller(p, 'histoires');
  await p.getByRole('heading', { level: 1, name: 'Histoires' }).waitFor();
  if (oui) await p.getByRole('link', { name: titre }).waitFor();
  else assert.equal(await p.getByRole('link', { name: titre }).count(), 0, `${titre} ne devrait pas être visible`);
};

try {
  const tel = await appareil();
  await histoire(tel, 'Avant le compte');
  await connecter(tel, 'alice', 'faux');
  await tel.getByText(/e-mail ou mot de passe incorrect/).waitFor();
  await connecter(tel, 'intrus');
  await tel.getByText(/pas inscrit comme membre/).waitFor();
  await connecter(tel, 'alice');
  await aJour(tel);
  await voit(tel, 'Avant le compte');

  // Second appareil d'Alice : tout arrive ; l'effacement repart dans l'autre sens.
  const ordi = await appareil();
  await connecter(ordi, 'alice');
  await aJour(ordi);
  await voit(ordi, 'Avant le compte');
  await histoire(ordi, 'Écrite sur ordinateur');
  await pousser(ordi);
  await pousser(tel);
  await voit(tel, 'Écrite sur ordinateur');
  await tel.getByRole('link', { name: 'Avant le compte' }).click();
  await bouton(tel, 'Supprimer cette histoire').click();
  await bouton(tel, 'Supprimer').click();
  await tel.getByText('Histoire supprimée').waitFor();
  await pousser(tel);
  await pousser(ordi);
  await voit(ordi, 'Avant le compte', false);

  // Fiches d'un livre : Alice (administratrice) importe, son autre appareil reçoit.
  await aller(ordi, 'reglages');
  await ordi.locator('#fiches').setInputFiles(new URL('./fiches-essai.json', import.meta.url).pathname);
  await ordi.getByText('2 fiches ajoutées').waitFor();
  await pousser(tel);
  await aller(tel, 'theorie');
  await bouton(tel, 'Par livre').click();
  await tel.getByRole('button', { name: /^Livre d'essai/ }).waitFor();

  // Bruno, sur le même téléphone, après le départ d'Alice.
  await aller(tel, 'reglages');
  await bouton(tel, 'Se déconnecter').click();
  await tel.locator('#n-email').waitFor();
  await voit(tel, 'Écrite sur ordinateur', false);
  assert.ok(!(await tel.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).some((n) => n.startsWith('cajac-memoire-')), 'les données du compte quitté restent sur l’appareil');
  await connecter(tel, 'bruno');
  await aJour(tel);
  await voit(tel, 'Écrite sur ordinateur', false);

  // Simple membre : il lit les fiches, sans pouvoir en importer ni en retirer.
  await aller(tel, 'theorie');
  await bouton(tel, 'Par livre').click();
  await tel.getByRole('button', { name: /^Livre d'essai/ }).waitFor();
  await aller(tel, 'reglages');
  await tel.getByRole('button', { name: /Fiches des livres/ }).waitFor();
  assert.equal(await tel.locator('#fiches').count(), 0);
  await aller(ordi, 'reglages');
  await bouton(ordi, "Retirer Livre d'essai (fictif)").click();
  await bouton(ordi, 'Retirer le livre').click();
  await ordi.getByText('Livre retiré').waitFor();
  await pousser(tel);
  await aller(tel, 'theorie');
  await bouton(tel, 'Par livre').click();
  await tel.getByRole('heading', { level: 1, name: 'Théorie' }).waitFor();
  assert.equal(await tel.getByRole('button', { name: /^Livre d'essai/ }).count(), 0);

  // Panne : le changement attend, survit à la déconnexion, et ne va qu'à son auteur.
  panne = true;
  await histoire(tel, 'Secret de Bruno');
  await aller(tel, 'reglages');
  await tel.getByText(/Synchronisation impossible/).waitFor();
  await bouton(tel, 'Se déconnecter').click();
  await bouton(tel, 'Me déconnecter').click();
  await tel.locator('#n-email').waitFor();
  panne = false;
  await connecter(tel, 'alice');
  await aJour(tel);
  await voit(tel, 'Secret de Bruno', false);
  await voit(tel, 'Écrite sur ordinateur');
  await aller(tel, 'reglages');
  await bouton(tel, 'Se déconnecter').click();
  await tel.locator('#n-email').waitFor();
  await connecter(tel, 'bruno');
  await aJour(tel);
  await voit(tel, 'Secret de Bruno');
  const { rows } = await db.query("select contenu ->> 'titre' as titre, user_id from memoire_objets where magasin = 'histoires' and not supprime order by titre");
  assert.deepEqual(rows, [{ titre: 'Écrite sur ordinateur', user_id: ALICE }, { titre: 'Secret de Bruno', user_id: BRUNO }].sort((a, b) => rows.findIndex((x) => x.titre === a.titre) - rows.findIndex((x) => x.titre === b.titre)));
  assert.deepEqual(erreurs, []);
  console.log('Synchronisation : OK');
} catch (e) {
  console.log('Erreurs de page :', erreurs);
  throw e;
} finally {
  await nav.close();
  await serveur.close();
  passerelle.close();
}
process.exit(0);
