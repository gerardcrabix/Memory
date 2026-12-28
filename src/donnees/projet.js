// Projet Supabase de CAJAC-Mémoire, distinct de celui du jardin.
// La clé publique (sb_publishable_) peut être ici : sans compte membre, la base
// refuse tout. Ne jamais mettre une clé secrète (sb_secret_, service_role).
export const ADRESSE = import.meta.env.VITE_SUPABASE_URL ?? '';
export const CLE = import.meta.env.VITE_SUPABASE_CLE ?? '';
