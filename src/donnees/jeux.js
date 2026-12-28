// Votre code des chiffres, à connaître par cœur avant les exercices de méthode. Une ligne par carte :
// clé | recto | verso | histoire. Dans la table : nombre | mot | sons | scène.
const SONS = `
0|Le chiffre 0 : quels sons ?|S, Z|« Zéro » commence par Z. Un zéro crevé siffle : ssss.
1|Le chiffre 1 : quels sons ?|T, D|Le T tient debout sur une seule jambe, comme le 1.
2|Le chiffre 2 : quel son ?|N|Le n a deux jambes. Il court après deux nageurs.
3|Le chiffre 3 : quel son ?|M|Le m a trois jambes, comme un tabouret qui trotte.
4|Le chiffre 4 : quel son ?|R|« Quatre » finit par un R qui racle : quatRRRe.
5|Le chiffre 5 : quel son ?|L|Main gauche ouverte, cinq doigts : le pouce et l’index dessinent un L.
6|Le chiffre 6 : quels sons ?|CH, J|Six CHats en Jupe descendent l’escalier.
7|Le chiffre 7 : quels sons ?|K, G dur|Deux 7 dos à dos, collés à un mur, dessinent un K.
8|Le chiffre 8 : quels sons ?|F, V|Un f écrit à la main fait deux boucles, comme le 8.
9|Le chiffre 9 : quels sons ?|P, B|Le 9 vu dans un miroir est un P. La tête en bas, c’est un b.`;

const TABLE = `
00|SOSIE|S Z|Votre sosie sonne à la porte et réclame votre place à table.
01|SODA|S D|Secoué trop fort, le soda décolle et perce le plafond.
02|SAUNA|S N|Dans le sauna, un bonhomme de neige fond en maillot de bain.
03|SUMO|S M|Un sumo saute sur un trampoline et ne redescend pas.
04|SOURIS|S R|Une souris grignote le câble de votre ordinateur et s’illumine.
05|SEL|S L|Une salière géante enneige la salle à manger.
06|SIÈGE|S J|Votre siège part tout seul en marche arrière.
07|SAC|S K|Un sac ouvre grand sa fermeture et avale son propriétaire.
08|SAVON|S V|Le savon glisse, tout le monde tombe en file indienne.
09|SAPIN|S P|Le sapin secoue ses boules comme un chien mouillé.
10|TASSE|T S|La tasse de thé déborde et noie la nappe.
11|TÊTE|T T|Une tête de statue éternue dans le musée.
12|TONNEAU|T N|Un tonneau dévale la rue et gagne la course cycliste.
13|DAME|D M|La dame de cœur sort de sa carte et vous gifle.
14|TOUR|T R|La tour penche, bâille et se couche sur la place.
15|TÉLÉ|T L|La télé tombe du balcon en continuant le journal.
16|DOUCHE|D CH|La douche crache du chocolat brûlant.
17|TANK|T K|Un tank rose cherche une place au supermarché.
18|DAUPHIN|D F|Un dauphin en costume saute par-dessus votre bureau.
19|TAUPE|T P|Une taupe à lunettes surgit au milieu du salon.
20|NOCE|N S|À la noce, la mariée plonge dans la pièce montée.
21|NOTE|N T|Une note de musique géante écrase le piano.
22|NONNE|N N|Une nonne passe en trottinette dans la nef.
23|NEM|N M|Un nem bouillant saute de l’assiette dans votre poche.
24|NOIR|N R|Panne de courant : il fait noir, quelqu’un rit derrière vous.
25|NOËL|N L|Le père Noël reste coincé, bottes en l’air, dans la cheminée.
26|NICHE|N CH|Le facteur s’est réfugié dans la niche du chien.
27|NUQUE|N K|Un glaçon glisse lentement le long de votre nuque.
28|NAVET|N V|Un navet reçoit l’Oscar du plus mauvais film.
29|NAPPE|N P|On tire la nappe d’un coup : tout s’envole.
30|MAISON|M Z|La maison se lève sur deux jambes et déménage.
31|MOTO|M T|Une moto traverse la bibliothèque à fond.
32|MOINE|M N|Un moine fait du skate dans le cloître.
33|MOMIE|M M|La momie se déroule entièrement en courant.
34|MUR|M R|Le mur se retourne parce que vous le chatouillez.
35|MIEL|M L|Vos chaussures sont pleines de miel, chaque pas s’étire.
36|MOUCHE|M CH|Une mouche grosse comme un chien se pose sur le rôti.
37|MÉGOT|M G|Un mégot fume tout seul et tousse.
38|MAFIA|M F|La mafia vous livre une pizza et attend le pourboire.
39|MAMBO|M B|Tout le métro danse le mambo entre deux stations.
40|ROSE|R Z|Une rose vous mord le doigt quand vous la sentez.
41|RÂTEAU|R T|Vous marchez sur le râteau : le manche en plein front.
42|REINE|R N|La reine descend du carrosse en baskets.
43|RAME|R M|La rame casse, vous pagayez avec une poêle.
44|HORREUR|R R|Devant le film d’horreur, le pop-corn hurle aussi.
45|ROULEAU|R L|Un rouleau à pâtisserie aplatit la voiture du voisin.
46|RUCHE|R CH|Vous mettez la ruche sur la tête en croyant mettre un casque.
47|ROCK|R K|Au concert de rock, la guitare explose en confettis.
48|RAVIN|R V|Le bus s’arrête, deux roues au-dessus du ravin.
49|ROBE|R B|La robe s’accroche à la porte et se détricote.
50|LASSO|L S|Un cow-boy attrape votre valise au lasso à la gare.
51|LAITUE|L T|Une laitue s’évente avec ses propres feuilles.
52|LUNE|L N|La lune tombe dans la piscine et l’éclabousse.
53|LAMA|L M|Le lama crache sur l’écran de votre téléphone.
54|LOIR|L R|Un loir ronfle dans la théière.
55|LILAS|L L|Le lilas pousse dans l’oreille du jardinier.
56|LUGE|L J|Une luge dévale l’escalier de l’immeuble.
57|LAC|L K|On tire la bonde et le lac entier se vide.
58|LAVE|L V|La lave coule dans l’évier et fait la vaisselle.
59|LOUPE|L P|Sous la loupe, la fourmi porte une cravate.
60|CHAISE|CH Z|La chaise recule juste quand vous vous asseyez.
61|CHÂTEAU|CH T|La marée emporte le château avec le roi dedans.
62|CHAÎNE|CH N|Un vélo traîne une chaîne d’ancre de bateau.
63|CHAMEAU|CH M|Le chameau boit toute la fontaine à la paille.
64|CHAR|CH R|Un char romain grille le feu rouge.
65|CHALET|CH L|Le chalet glisse sur la piste et double les skieurs.
66|CHOUCHOU|CH CH|Un chouchou à cheveux géant coiffe l’obélisque.
67|CHÈQUE|CH K|Un chèque géant ne passe pas la porte de la banque.
68|CHEF|CH F|Le chef sale la soupe avec sa toque.
69|CHAPEAU|CH P|Le lapin tire le magicien de son chapeau.
70|GAZ|G Z|Gonflé au gaz, votre oncle flotte au plafond.
71|GÂTEAU|G T|Le gâteau souffle ses bougies lui-même.
72|CANOË|K N|Un canoë descend les Champs-Élysées sous l’orage.
73|GOMME|G M|La gomme efface les pieds du professeur.
74|GARE|G R|Toute la gare part, le train reste à quai.
75|KOALA|K L|Le koala s’accroche à votre jambe et s’endort.
76|CAGE|K J|Le dompteur est dans la cage, les lions applaudissent.
77|COQ|K K|Le coq sonne avec un réveil autour du cou.
78|CAFÉ|K F|Le café est si fort que la cuillère tient debout.
79|CAPE|K P|La cape s’envole sans son super-héros.
80|FUSÉE|F Z|La fusée décolle avec le linge encore accroché.
81|PHOTO|F T|Sur la photo, votre grand-père cligne de l’œil.
82|VAN|V N|Le van de camping se gare sur la plage, dans l’eau.
83|FUMÉE|F M|La fumée sort de vos oreilles après le piment.
84|PHARE|F R|Le phare cherche ses clés avec sa lampe.
85|VÉLO|V L|Le vélo pédale sur le dos de son cycliste.
86|VACHE|V CH|La vache fait la queue à la fromagerie.
87|PHOQUE|F K|Le phoque jongle avec vos œufs.
88|FÈVE|F V|Vous croquez la fève : la dent reste dans la galette.
89|VIP|V P|Le VIP trébuche sur le tapis rouge et l’emporte.
90|BUS|B S|Le bus s’agenouille pour laisser monter une fourmi.
91|BATEAU|B T|Un bateau est coincé dans le lave-auto.
92|PIANO|P N|Un piano descend l’escalier en jouant tout seul.
93|POMME|P M|La pomme assomme un savant sous l’arbre.
94|BIÈRE|B R|La bière déborde et le bar devient une piscine.
95|PELLE|P L|La pelle creuse et ressort en Australie.
96|BOUCHE|B CH|Une bouche géante embrasse le pare-brise.
97|BAGUE|B G|La bague tombe dans la soupe du futur marié.
98|BŒUF|B F|Un bœuf en tutu traverse le ring de boxe.
99|BÉBÉ|B B|Le bébé conduit la poussette, les parents dedans.`;

const lire = (jeu, texte) => texte.trim().split('\n').map((l) => {
  const [cle, recto, verso, histoire] = l.split('|');
  return { id: `j-${jeu}-${cle}`, jeu, recto, verso, histoire };
});

export const JEUX = [
  { id: 'sons', nom: 'Les sons des chiffres', aide: 'à savoir avant la table', lecon: 'majeur', cartes: lire('sons', SONS) },
  {
    id: 'table', nom: 'La table de 00 à 99', aide: 'une image par nombre', lecon: 'majeur',
    cartes: TABLE.trim().split('\n').map((l) => {
      const [nombre, mot, sons, scene] = l.split('|');
      return { id: `j-table-${nombre}`, jeu: 'table', nombre, mot, sons, recto: nombre, verso: mot, histoire: scene };
    }),
  },
];
