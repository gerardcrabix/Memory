// Exercices de méthode : des données tirées au hasard à chaque partie, que l'on
// ne peut pas connaître d'avance. Sans la méthode, elles ne tiennent pas.
import { estJuste, melanger } from './questions.js';

const OBJETS = 'parapluie,violon,citron,échelle,marteau,aquarium,bougie,valise,ananas,trompette,cactus,horloge,hamac,pingouin,arrosoir,casque,tambour,fusée,éponge,lanterne,râteau,pastèque,boussole,chaussette,enclume,cerf-volant,gaufrier,perroquet,accordéon,brouette,igloo,louche,périscope,toboggan,épouvantail,sifflet,crocodile,théière,girouette,matelas'.split(',');
const LIEUX = ['Votre porte d’entrée', 'Le porte-manteau', 'Le canapé', 'La télévision', 'La table', 'L’évier', 'Le réfrigérateur', 'La douche', 'Le lit', 'La fenêtre'];
const NOMS = 'Marchand,Lefèvre,Garnier,Chevalier,Boucher,Carpentier,Fontaine,Rivière,Meunier,Berger,Leblanc,Charpentier,Tessier,Poulain,Lacroix,Maréchal,Vasseur,Perrin,Gauthier,Delmas'.split(',');
const TRAITS = 'des sourcils en broussaille,un menton en galoche,des oreilles décollées,un grain de beauté sur le nez,des lunettes rondes jaunes,une mèche blanche,des dents écartées,un cou très long,des pommettes rouges,une moustache en guidon,un front immense,des yeux très clairs,une cicatrice au sourcil,des taches de rousseur,un nez en trompette,une barbe tressée'.split(',');
const INVENTIONS = 'la fourchette musicale,le parapluie à pédales,la chaussette chauffante,le réveil à plumes,la brouette volante,le savon parlant,la cravate télescopique,le chapeau-arrosoir,l’échelle pliante pour chats,la cuillère à ressort,le vélo à voile,la lampe à eau,le tabouret sauteur,les lunettes à essuie-glaces'.split(',');
const PSEUDO = 'brilvo,tamek,souplin,gorvane,pilouque,zentar,maflu,dorbec,quivel,rastoune,fombric,nulpa,clavise,hobrin,jaspou,vertogne,kimpal,odrille'.split(',');

const tirer = (liste, n, hasard) => melanger(liste, hasard).slice(0, n);
const nombre = (hasard, permis) => permis.length ? permis[Math.floor(hasard() * permis.length)] : String(Math.floor(hasard() * 100)).padStart(2, '0');

// Chaque exercice rend des lignes { montre, demande, reponse, paire? }.
export const METHODES = [
  {
    id: 'nombres', nom: 'Retenir un long nombre', lecon: 'majeur', aide: 'votre major system, paire par paire', debut: 2, max: 10, unite: 'paires',
    etapes: ['Coupez le nombre en paires de chiffres.', 'Changez chaque paire en votre mot.', 'Faites agir les images les unes sur les autres, dans l’ordre.'],
    creer: (n, permis, hasard) => Array.from({ length: n }, (_, i) => { const p = nombre(hasard, permis); return { montre: p, demande: `Paire ${i + 1}`, reponse: p, paire: p }; }),
  },
  {
    id: 'dates', nom: 'Dates que personne ne connaît', lecon: 'majeur', aide: 'inventions imaginaires et leur année', debut: 2, max: 6, unite: 'dates',
    etapes: ['Coupez l’année en deux paires : 14 et 62.', 'Changez chaque paire en votre mot.', 'Mettez les deux mots en scène avec l’invention.'],
    creer: (n, permis, hasard) => tirer(INVENTIONS, n, hasard).map((x) => { const de = `de ${x}`.replace(/^de le /, 'du '); const siecle = permis.filter((p) => p >= '11' && p <= '19'); const a = `${siecle.length ? nombre(hasard, siecle) : 11 + Math.floor(hasard() * 9)}${nombre(hasard, permis)}`; return { montre: `Invention ${de} : ${a}`, demande: `Année de l’invention ${de}`, reponse: a, paire: a.slice(2), siecle: a.slice(0, 2) }; }),
  },
  {
    id: 'chaine', nom: 'Une liste dans l’ordre', lecon: 'chaine', aide: 'l’histoire en chaîne', debut: 5, max: 20, unite: 'mots',
    etapes: ['Voyez le premier objet, en grand.', 'Il agit sur le deuxième, qui agit sur le troisième.', 'Pour réciter, déroulez le film.'],
    creer: (n, _, hasard) => tirer(OBJETS, n, hasard).map((o, i) => ({ montre: `${i + 1}. ${o}`, demande: `Objet n° ${i + 1}`, reponse: o })),
  },
  {
    id: 'crochets', nom: 'Retrouver le n° 7 sans réciter', lecon: 'crochets', aide: 'les chiffres en images comme crochets', debut: 5, max: 9, unite: 'mots',
    etapes: ['Prenez l’image du numéro : 1 bougie, 2 cygne, 3 trident…', 'Faites-la agir sur l’objet.', 'On vous interrogera dans le désordre.'],
    creer: (n, _, hasard) => tirer(OBJETS.filter((o) => o !== 'bougie'), n, hasard).map((o, i) => ({ montre: `${i + 1}. ${o}`, demande: `Objet n° ${i + 1}`, reponse: o })),
    desordre: true,
  },
  {
    id: 'palais', nom: 'Le palais de mémoire', lecon: 'palais', aide: 'un objet par lieu de la maison', debut: 4, max: 10, unite: 'lieux',
    etapes: ['Imaginez ces lieux chez vous, dans cet ordre.', 'Posez l’objet dans le lieu, énorme et en mouvement.', 'Pour répondre, refaites le trajet.'],
    creer: (n, _, hasard) => tirer(OBJETS, n, hasard).map((o, i) => ({ montre: `${LIEUX[i]} : ${o}`, demande: LIEUX[i], reponse: o })),
  },
  {
    id: 'noms', nom: 'Noms et visages', lecon: 'noms', aide: 'un nom accroché à un trait', debut: 3, max: 10, unite: 'personnes',
    etapes: ['Choisissez le trait décrit et grossissez-le.', 'Changez le nom en une image : Berger, un mouton.', 'Collez l’image sur le trait.'],
    creer: (n, _, hasard) => { const t = tirer(TRAITS, n, hasard); return tirer(NOMS, n, hasard).map((nom, i) => ({ montre: `${nom} : ${t[i]}`, demande: `La personne qui a ${t[i]}`, reponse: nom })); },
    desordre: true,
  },
  {
    id: 'mots', nom: 'Mots d’une langue inventée', lecon: 'vocabulaire', aide: 'le mot-clé qui sonne pareil', debut: 3, max: 10, unite: 'mots',
    etapes: ['Cherchez un mot français qui sonne comme le mot inconnu.', 'Mettez-le en scène avec le sens.', 'Redites le mot à voix haute.'],
    creer: (n, _, hasard) => { const sens = tirer(OBJETS, n, hasard); return tirer(PSEUDO, n, hasard).map((m, i) => ({ montre: `${m} = ${sens[i]}`, demande: `Que veut dire « ${m} » ?`, reponse: sens[i] })); },
    desordre: true,
  },
];

export const partie = (m, n, permis = [], hasard = Math.random) => {
  const lignes = m.creer(n, permis, hasard);
  return { lignes, questions: m.desordre ? melanger(lignes, hasard) : lignes };
};

export const juste = (ligne, saisie) => (/^\d+$/.test(ligne.reponse) ? saisie.replace(/\D/g, '') === ligne.reponse : estJuste({ reponses: [ligne.reponse] }, saisie));

// Sans faute : un cran de plus. Moins de la moitié : un cran de moins.
export const niveau = (m, dernier) => {
  if (!dernier) return m.debut;
  const n = dernier.total + (dernier.juste === dernier.total ? 1 : dernier.juste * 2 < dernier.total ? -1 : 0);
  return Math.min(m.max, Math.max(m.debut, n));
};
