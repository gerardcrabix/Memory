// Stockage local (IndexedDB), une base par compte : deux personnes qui se
// servent du même appareil ne mélangent jamais leurs cartes.
// « synchro » retient ce qui doit partir vers la copie en ligne : elle est
// écrite dans la même transaction que la donnée.
import { deleteDB, openDB } from 'idb';

export const STORES = ['paquets', 'cartes', 'etats', 'revisions', 'histoires', 'resultats'];
const REGLAGES = ['images', 'lues', 'borderline', 'perso', 'learnings'];
const COMPTE = 'cajac-memoire-compte';

export const compteLocal = () => {
  try {
    return localStorage.getItem(COMPTE) ?? '';
  } catch {
    return '';
  }
};
const nomDe = (uid) => (uid ? `cajac-memoire-${uid}` : 'cajac-memoire');
const ouvrirBase = (uid) =>
  openDB(nomDe(uid), 1, {
    upgrade(db) {
      for (const s of STORES) db.createObjectStore(s, { keyPath: 'id' });
      db.createObjectStore('synchro', { keyPath: 'cle' });
      // Fiches des livres : copie de la bibliothèque commune.
      db.createObjectStore('fiches', { keyPath: 'id' });
      db.createObjectStore('kv');
    },
  });
const ouvrir = ouvrirBase(compteLocal());

export const nouvelId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const marquer = async (tx, store, id) => {
  const s = tx.objectStore('synchro');
  const cle = `${store}/${id}`;
  await s.put({ ...(await s.get(cle)), cle, store, id, attente: nouvelId() });
};

export async function toutLire(db0) {
  const db = db0 ?? (await ouvrir);
  const valeurs = await Promise.all([...STORES.map((s) => db.getAll(s)), ...['images', 'lues', 'borderline', 'sauvegardeLe', 'nuageLe', 'perso', 'learnings'].map((k) => db.get('kv', k)), db.getAll('synchro'), db.getAll('fiches'), db.get('kv', 'admin')]);
  const [paquets, cartes, etats, revisions, histoires, resultats, images, lues, borderline, sauvegardeLe, nuageLe, perso, learnings, synchro, fiches, admin] = valeurs;
  return { paquets, cartes, etats, revisions, histoires, resultats, images: images ?? {}, lues: lues ?? {}, borderline: !!borderline, perso: perso ?? {}, learnings: learnings ?? {}, sauvegardeLe, nuageLe, nbAttente: synchro.filter((x) => x.attente).length, fiches, admin: !!admin };
}

// Écrit et efface en une fois : tout ou rien.
export async function ecrire(ajouts = {}, retraits = {}) {
  const noms = [...new Set([...Object.keys(ajouts), ...Object.keys(retraits)])];
  const tx = (await ouvrir).transaction([...noms, 'synchro'], 'readwrite');
  for (const s of noms) {
    for (const o of ajouts[s] ?? []) {
      tx.objectStore(s).put(o);
      await marquer(tx, s, o.id);
    }
    for (const id of retraits[s] ?? []) {
      tx.objectStore(s).delete(id);
      await marquer(tx, s, id);
    }
  }
  await tx.done;
}
export async function regler(cle, valeur) {
  const tx = (await ouvrir).transaction(['kv', 'synchro'], 'readwrite');
  tx.objectStore('kv').put(valeur, cle);
  if (REGLAGES.includes(cle)) await marquer(tx, 'kv', cle);
  await tx.done;
}
export const lireCle = async (cle) => (await ouvrir).get('kv', cle);

// --- Changement de compte ---
// Ce qui a été fait sans compte suit la personne qui se connecte, puis quitte
// l'espace commun de l'appareil. L'app est rechargée juste après.
export async function prendreCompte(uid) {
  const db = await ouvrir;
  if (compteLocal()) throw new Error('un compte est déjà ouvert sur cet appareil');
  const d = await toutLire(db);
  const cible = await ouvrirBase(uid);
  const reste = await cible.get('kv', 'adoption');
  if (!reste && d.nbAttente) await cible.put('kv', Object.fromEntries([...STORES, ...REGLAGES].map((k) => [k, d[k]])), 'adoption');
  cible.close();
  if (!reste) {
    const tx = db.transaction([...STORES, 'kv', 'synchro'], 'readwrite');
    for (const s of [...STORES, 'kv', 'synchro']) tx.objectStore(s).clear();
    await tx.done;
  }
  localStorage.setItem(COMPTE, uid);
}
// Après la première réception : n'ajoute que ce que le compte n'a pas déjà.
export async function adopter() {
  const tx = (await ouvrir).transaction([...STORES, 'kv', 'synchro'], 'readwrite');
  const a = await tx.objectStore('kv').get('adoption');
  if (a) {
    const absent = async (s, id) => !(await tx.objectStore('synchro').get(`${s}/${id}`));
    for (const s of STORES) for (const o of a[s]) if (await absent(s, o.id)) { tx.objectStore(s).put(o); await marquer(tx, s, o.id); }
    for (const k of REGLAGES) if (await absent('kv', k)) { tx.objectStore('kv').put(a[k], k); await marquer(tx, 'kv', k); }
    tx.objectStore('kv').delete('adoption');
  }
  await tx.done;
}
// Tout est parti en ligne : l'appareil ne garde rien. Sinon la base reste, et
// l'envoi reprendra à la prochaine connexion de la même personne.
export async function quitterCompte() {
  const uid = compteLocal();
  const db = await ouvrir;
  const vide = !(await db.getAll('synchro')).some((x) => x.attente) && !(await db.get('kv', 'adoption'));
  localStorage.removeItem(COMPTE);
  db.close();
  if (uid && vide) await deleteDB(nomDe(uid));
}

// --- Échanges avec la copie en ligne (nuage.js) ---
export async function enAttente() {
  const db = await ouvrir;
  const L = (await db.getAll('synchro')).filter((x) => x.attente);
  return Promise.all(L.map(async (x) => ({ ...x, objet: await db.get(x.store, x.id) })));
}
// Un changement fait pendant l'envoi a un autre numéro : il reste en attente.
export async function envoyes(lot, versions) {
  const tx = (await ouvrir).transaction('synchro', 'readwrite');
  for (const { cle, store, id, attente } of lot) {
    if (!versions.has(cle)) continue;
    const x = await tx.store.get(cle);
    await tx.store.put({ cle, store, id, version: versions.get(cle), ...(x.attente === attente ? {} : { attente: x.attente }) });
  }
  await tx.done;
}
// Ce qui a été modifié ici et pas encore envoyé n'est jamais écrasé.
export async function recevoir(lignes, curseur) {
  const tx = (await ouvrir).transaction([...STORES, 'kv', 'synchro'], 'readwrite');
  for (const l of lignes) {
    if (l.magasin !== 'kv' && !STORES.includes(l.magasin)) continue;
    const cle = `${l.magasin}/${l.id}`;
    const x = await tx.objectStore('synchro').get(cle);
    if (x?.attente || x?.version === l.modifie_le) continue;
    const s = tx.objectStore(l.magasin);
    if (l.supprime) s.delete(l.id);
    else if (l.magasin === 'kv') s.put(l.contenu, l.id);
    else s.put(l.contenu);
    tx.objectStore('synchro').put({ cle, store: l.magasin, id: l.id, version: l.modifie_le });
  }
  if (curseur) tx.objectStore('kv').put(curseur, 'nuageCurseur');
  await tx.done;
}

// Bibliothèque : ce qui vient d'en ligne, ou d'un import fait sans compte.
export async function rangerFiches(lignes, curseur) {
  const tx = (await ouvrir).transaction(['fiches', 'kv'], 'readwrite');
  for (const l of lignes) {
    if (l.supprime) tx.objectStore('fiches').delete(l.id);
    else tx.objectStore('fiches').put(l.contenu);
  }
  if (curseur) tx.objectStore('kv').put(curseur, 'fichesCurseur');
  await tx.done;
}

// --- Sauvegarde ---
export async function exporter() {
  const { sauvegardeLe: _s, nuageLe: _n, nbAttente: _a, fiches: _f, admin: _d, ...d } = await toutLire();
  return JSON.stringify({ app: 'cajac-memoire', version: 1, exporteLe: new Date().toISOString(), ...d });
}
// Valide sans rien écrire : un mauvais fichier ne touche pas aux données.
// Un lot de cartes devient un document, à valider avant toute révision.
export async function ajouterCartes(lot, source, statut = 'a_valider') {
  const p = { id: nouvelId(), titre: source?.titre || lot.titre, auteur: source?.auteur || lot.auteur };
  await ecrire({ paquets: [p], cartes: lot.cartes.map((c) => ({ ...c, id: nouvelId(), paquet: p.id, statut })) });
  return p.id;
}
export function lireSauvegarde(texte) {
  let d;
  try {
    d = JSON.parse(texte);
  } catch { /* même message que ci-dessous */ }
  if (d?.app !== 'cajac-memoire' || d.version !== 1) throw new Error("ce fichier n'est pas une sauvegarde CAJAC-Mémoire");
  for (const s of STORES) if (!Array.isArray(d[s]) || d[s].some((o) => typeof o?.id !== 'string')) throw new Error(`sauvegarde incomplète (${s})`);
  return d;
}
// Remet ce que contient le fichier, sans effacer ce qui a été ajouté depuis.
export async function restaurer(d) {
  await ecrire(Object.fromEntries(STORES.map((s) => [s, d[s]])));
  for (const k of REGLAGES) if (d[k] != null) await regler(k, d[k]);
}
