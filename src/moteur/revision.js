// Révision espacée : algorithme FSRS, au jour près. Fonctions pures.
import { createEmptyCard, fsrs, generatorParameters, Rating } from 'ts-fsrs';
import { ajouterJours, iso, versDate } from './dates.js';

const moteur = fsrs(generatorParameters({ enable_short_term: false, enable_fuzz: false }));
export const NOTES = { rate: Rating.Again, difficile: Rating.Hard, bien: Rating.Good, facile: Rating.Easy };
export const NOUVELLES_PAR_JOUR = 10;

// L'état est gardé en texte simple : la même forme sur l'appareil et en ligne.
export function noter(etat, note, maintenant = new Date()) {
  const { card } = moteur.next(etat ?? createEmptyCard(maintenant), maintenant, NOTES[note]);
  return JSON.parse(JSON.stringify(card));
}
export const joursAvant = (etat, note, maintenant = new Date()) => Math.max(1, Math.round((new Date(noter(etat, note, maintenant).due) - maintenant) / 864e5));

const jourDu = (e) => iso(new Date(e.due));
// Les cartes échues, les plus anciennes d'abord, puis quelques nouvelles.
export function aRevoir(cartes, etats, auj, dejaNouvelles = 0) {
  const par = new Map(etats.map((e) => [e.id, e]));
  const dues = cartes.filter((c) => par.has(c.id) && jourDu(par.get(c.id)) <= auj).sort((a, b) => par.get(a.id).due.localeCompare(par.get(b.id).due));
  const neuves = cartes.filter((c) => !par.has(c.id)).slice(0, Math.max(0, NOUVELLES_PAR_JOUR - dejaNouvelles));
  return [...dues, ...neuves];
}
// Nombre de cartes prévues chaque jour. Le retard compte pour aujourd'hui.
export function prevoir(cartes, etats, auj, n = 15) {
  const ids = new Set(cartes.map((c) => c.id));
  const jours = Array.from({ length: n }, (_, i) => ({ d: ajouterJours(auj, i), n: 0 }));
  for (const e of etats) {
    if (!ids.has(e.id)) continue;
    const d = jourDu(e);
    const i = d <= auj ? 0 : Math.round((versDate(d) - versDate(auj)) / 864e5);
    if (jours[i]) jours[i].n++;
  }
  return jours;
}
