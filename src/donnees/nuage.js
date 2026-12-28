// Copie en ligne (Supabase). L'appareil reste la référence : l'app marche hors
// ligne, chaque changement attend dans « synchro » puis part ici.
import * as base from './base.js';
import { ADRESSE, CLE } from './projet.js';

// GitHub Pages sert toutes les apps du compte sous la même origine : ce nom doit
// rester différent de celui du jardin, sinon les sessions s'écraseraient.
const SESSION = 'cajac-memoire-session';
const PAGE = 500;
export const configure = !!(ADRESSE && CLE);

let client;
async function ouvrir() {
  if (client) return client;
  const { createClient } = await import('@supabase/supabase-js');
  return (client ??= createClient(ADRESSE, CLE, { auth: { storageKey: SESSION, detectSessionInUrl: false } }));
}

const texte = (e) => {
  if (e.code === 'PGRST205' || e.code === '42P01') return "la base n'est pas prête : le fichier SQL n'a pas été exécuté";
  if (e.code === '42501') return "ce compte n'est pas autorisé";
  if (e.code === 'invalid_credentials') return 'e-mail ou mot de passe incorrect';
  if (e.code === 'email_not_confirmed') return "l'adresse e-mail n'est pas confirmée";
  if (e.code === 'weak_password') return 'mot de passe trop faible';
  if (/fetch|network|load failed/i.test(e.message)) return navigator.onLine ? 'base injoignable' : 'hors ligne';
  return e.message;
};
const lire = async (requete) => {
  const { data, error } = await requete;
  if (error) throw new Error(texte(error), { cause: error });
  return data;
};

export const connecte = () => configure && !!base.compteLocal();
export async function compte() {
  const { data } = await (await ouvrir()).auth.getSession();
  return data.session?.user.email ?? '';
}
export async function connecter(email, password) {
  const c = await ouvrir();
  const { user } = await lire(c.auth.signInWithPassword({ email, password }));
  try {
    const membre = await lire(c.from('memoire_membres').select('user_id'));
    if (!membre.length) throw new Error("ce compte existe, mais il n'est pas inscrit comme membre");
    await base.prendreCompte(user.id);
  } catch (e) {
    await c.auth.signOut({ scope: 'local' });
    throw e;
  }
}
// Session expirée : on se reconnecte au compte déjà ouvert, pas à un autre.
export async function reconnecter(email, password) {
  const c = await ouvrir();
  const { user } = await lire(c.auth.signInWithPassword({ email, password }));
  if (user.id === base.compteLocal()) return;
  await c.auth.signOut({ scope: 'local' });
  throw new Error("cet appareil est ouvert sur un autre compte : déconnectez d'abord celui-ci");
}
export const changerMotDePasse = async (password) => lire((await ouvrir()).auth.updateUser({ password }));
export async function deconnecter() {
  await synchroniser().catch(() => {});
  await base.quitterCompte();
  await (await ouvrir()).auth.signOut({ scope: 'local' }).catch(() => {});
}

async function tirer(c) {
  const curseur = await base.lireCle('nuageCurseur');
  const lignes = [];
  for (let i = 0; ; i += PAGE) {
    let q = c.from('memoire_objets').select('magasin,id,contenu,supprime,modifie_le').order('modifie_le').order('magasin').order('id');
    // Une minute de recouvrement : deux écritures simultanées peuvent arriver
    // dans le désordre. Les lignes déjà reçues sont reconnues à leur version.
    if (curseur) q = q.gte('modifie_le', new Date(Date.parse(curseur) - 6e4).toISOString());
    const L = await lire(q.range(i, i + PAGE - 1));
    lignes.push(...L);
    if (L.length < PAGE) break;
  }
  await base.recevoir(lignes, lignes.at(-1)?.modifie_le);
}

async function pousser(c, user_id) {
  const attente = await base.enAttente();
  for (let i = 0; i < attente.length; i += 100) {
    const lot = attente.slice(i, i + 100);
    const lignes = lot.map(({ store, id, objet }) => ({ user_id, magasin: store, id, contenu: objet ?? null, supprime: objet === undefined }));
    const recus = await lire(c.from('memoire_objets').upsert(lignes, { onConflict: 'user_id,magasin,id' }).select('magasin,id,modifie_le'));
    await base.envoyes(lot, new Map(recus.map((r) => [`${r.magasin}/${r.id}`, r.modifie_le])));
  }
}

let enCours;
// Une seule synchronisation à la fois.
export function synchroniser() {
  return (enCours ??= (async () => {
    if (!navigator.onLine) throw new Error('hors ligne');
    const c = await ouvrir();
    const { data } = await c.auth.getSession();
    if (!data.session) throw new Error(navigator.onLine ? 'session expirée, reconnectez-vous' : 'hors ligne');
    if (data.session.user.id !== base.compteLocal()) throw new Error('session expirée, reconnectez-vous');
    await tirer(c);
    await base.adopter();
    await pousser(c, data.session.user.id);
    await base.regler('nuageLe', Date.now());
  })()
    .catch((e) => {
      throw e.cause ? e : new Error(texte(e), { cause: e });
    })
    .finally(() => {
      enCours = undefined;
    }));
}
