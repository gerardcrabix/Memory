// Le vrai schéma, dans un vrai Postgres embarqué : chacun chez soi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ouvrirBase, ALICE, BRUNO, INTRUS } from './postgres.mjs';

test('chaque compte ne lit et n’écrit que ses lignes', async () => {
  const { db, comme } = await ouvrirBase();
  const poser = (uid, pour, id = 'c1') => comme(uid, (tx) => tx.query("insert into memoire_objets (user_id, magasin, id, contenu) values ($1, 'cartes', $2, '{\"a\":1}')", [pour, id]));
  await poser(ALICE, ALICE);
  await poser(BRUNO, BRUNO);
  const lire = (uid) => comme(uid, async (tx) => (await tx.query('select user_id from memoire_objets')).rows.map((r) => r.user_id));
  assert.deepEqual(await lire(ALICE), [ALICE]);
  assert.deepEqual(await lire(BRUNO), [BRUNO]);
  assert.deepEqual(await lire(INTRUS), [], 'compte non membre');
  await assert.rejects(poser(BRUNO, ALICE, 'c2'), /row-level security/);
  await assert.rejects(poser(INTRUS, INTRUS, 'c3'), /row-level security/);
  await assert.rejects(lire(null), /permission denied/);
  const n = await comme(BRUNO, async (tx) => (await tx.query('update memoire_objets set supprime = true where user_id = $1', [ALICE])).affectedRows);
  assert.equal(n, 0);
  await assert.rejects(comme(BRUNO, (tx) => tx.query('update memoire_objets set user_id = $1', [ALICE])), /row-level security/);
  await assert.rejects(comme(INTRUS, (tx) => tx.query('insert into memoire_membres (user_id) values ($1)', [INTRUS])), /permission denied/);
  await assert.rejects(comme(ALICE, (tx) => tx.query("insert into memoire_objets (magasin, id, contenu) values ('cartes', 'gros', to_jsonb(repeat('x', 200001)))")), /memoire_taille/);
  await db.close();
});
