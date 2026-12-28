// Postgres embarqué (PGlite) avec ce que Supabase fournit d'office. Tests seulement.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const lire = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
export const [ALICE, BRUNO, INTRUS] = [1, 2, 3].map((n) => `00000000-0000-0000-0000-00000000000${n}`);

export async function ouvrirBase() {
  const db = new PGlite();
  await db.exec(lire('./supabase-stub.sql'));
  const schema = lire('../supabase/0001_memoire.sql');
  await db.exec(schema);
  // Le fichier promet de pouvoir être rejoué.
  await db.exec(schema);
  await db.query('insert into memoire_membres (user_id, admin) values ($1, true), ($2, false)', [ALICE, BRUNO]);
  // Comme PostgREST : un rôle et une identité, le temps d'une transaction.
  const comme = (uid, fn) => db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [uid ? JSON.stringify({ sub: uid }) : '']);
    await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
    return fn(tx);
  });
  return { db, comme };
}
