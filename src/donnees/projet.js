// Projet Supabase partagé avec CAJAC-Jardin (tables « memoire_ »).
// La clé publique (sb_publishable_) peut être ici : sans compte membre, la base
// refuse tout. Ne jamais mettre une clé secrète (sb_secret_, service_role).
// La version d'essai reste sans base. « || » : GitHub transmet une variable
// absente comme un texte vide.
const essai = import.meta.env.MODE === 'essai';
export const ADRESSE = import.meta.env.VITE_SUPABASE_URL || (essai ? '' : 'https://kgtjgxprsxkkqkwsqpon.supabase.co');
export const CLE = import.meta.env.VITE_SUPABASE_CLE || (essai ? '' : 'sb_publishable_3IUN3Uiijy3Gm_oePch1uA_gBNkdhk4');
