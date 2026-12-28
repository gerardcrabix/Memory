// Contrôle un lot de fiches avant import, et cherche chaque citation mot pour
// mot dans le texte extrait du livre.
// npm run fiches -- lots/livre.json livres/livre.txt
import { readFileSync } from 'node:fs';
import { lireFiches } from '../src/moteur/lots.js';

const [lot, livre] = process.argv.slice(2);
if (!lot || !livre) throw new Error('usage : npm run fiches -- <lot.json> <texte du livre>');
// Césures, espaces et apostrophes changent à l'extraction ; les mots, non.
const net = (x) => x.normalize('NFC').replace(/[\u00ad]|-\s*\n\s*/g, '').replace(/[’‘]/g, "'").replace(/[«»“”"]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const texte = net(readFileSync(livre, 'utf8'));
const F = lireFiches(readFileSync(lot, 'utf8'));
const absentes = F.flatMap((f) => f.passages.filter((p) => p.citation && !texte.includes(net(p.citation))).map((p) => `${f.id}, ${p.page} : ${p.citation}`));
const sans = F.flatMap((f) => f.passages).filter((p) => !p.citation).length;
console.log(`${F.length} fiches, ${F.flatMap((f) => f.questions).length} questions, ${sans} passages sans citation à relire à la main.`);
if (absentes.length) {
  console.error(`Citations introuvables dans le livre :\n${absentes.join('\n')}`);
  process.exit(1);
}
console.log('Toutes les citations sont dans le livre.');
