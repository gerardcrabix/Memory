// Dates locales au format AAAA-MM-JJ. Jamais toISOString() pour « aujourd'hui » :
// il renvoie la date UTC, fausse entre minuit et 2 h en France.
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

const p2 = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
// Midi : évite de changer de jour aux passages heure d'été / heure d'hiver.
export const versDate = (s) => new Date(`${s}T12:00:00`);
export function ajouterJours(s, n) {
  const d = versDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export const ecartJours = (a, b) => Math.round((versDate(b) - versDate(a)) / 864e5);
export const jourSemaine = (s) => JOURS[versDate(s).getDay()];
export function dateCourte(s) {
  const d = versDate(s);
  return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS_COURTS[d.getMonth()]}`;
}
export function dateLongue(s) {
  const d = versDate(s);
  return `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}
