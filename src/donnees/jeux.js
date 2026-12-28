// Jeux de cartes éclair de l'app. Une ligne par carte :
// clé | recto | verso | histoire. Dans la table : nombre | mot | sons | scène.
// Les noms en majuscules sont les images de la table de 00 à 99.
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

const DATES = `
jeanne|Jeanne d’Arc est brûlée à Rouen : 14..|1431|31, MOTO : Jeanne en armure tente de fuir le bûcher à moto.
constantinople|Chute de Constantinople : 14..|1453|53, LAMA : un lama crache sur les remparts, qui s’écroulent.
colomb|Christophe Colomb atteint l’Amérique : 14..|1492|92, PIANO : Colomb accoste sur un piano à queue, en jouant.
marignan|Bataille de Marignan : 15..|1515|15, TÉLÉ : François Ier regarde sa victoire à la télé, les pieds sur le canon.
villers|Ordonnance de Villers-Cotterêts, le français dans les actes de justice : 15..|1539|39, MAMBO : les juges chantent la loi en français sur un air de mambo.
nantes|Édit de Nantes : 15..|1598|98, BŒUF : catholiques et protestants partagent enfin le même bœuf.
henri4|Assassinat d’Henri IV : 16..|1610|10, TASSE : le roi lâche sa tasse, elle se brise dans le carrosse.
revocation|Révocation de l’édit de Nantes : 16..|1685|85, VÉLO : les protestants quittent la France à vélo, valise sur le guidon.
bastille|Prise de la Bastille : 17..|1789|89, VIP : la foule entre à la Bastille avec des bracelets VIP.
louis16|Exécution de Louis XVI : 17..|1793|93, POMME : au pied de la guillotine, c’est une pomme qui roule dans le panier.
sacre|Sacre de Napoléon : 18..|1804|04, SOURIS : une souris lui vole la couronne, alors il se la pose lui-même.
waterloo|Bataille de Waterloo : 18..|1815|15, TÉLÉ : Napoléon perd en direct et jette la télécommande sur la télé.
esclavage|Abolition définitive de l’esclavage en France : 18..|1848|48, RAVIN : on jette toutes les chaînes au fond du ravin.
republique3|Proclamation de la IIIe République : 18..|1870|70, GAZ : Gambetta s’envole de Paris dans un ballon gonflé au gaz.
laicite|Séparation des Églises et de l’État : 19..|1905|05, SEL : une ligne de sel coupe la table entre le curé et le maire.
guerre14|Début de la Première Guerre mondiale : 19..|1914|14, TOUR : la tour s’écroule au premier coup de canon.
armistice|Armistice de la Première Guerre mondiale : 19..|1918|18, DAUPHIN : un dauphin apporte la paix dans son bec, tout le monde plonge.
conges|Premiers congés payés en France : 19..|1936|36, MOUCHE : à la plage pour la première fois, une mouche se pose sur l’œuf dur.
vote|Droit de vote accordé aux femmes en France : 19..|1944|44, HORREUR : de vieux messieurs crient à l’horreur, elles votent en riant.
republique5|Début de la Ve République : 19..|1958|58, LAVE : de Gaulle traverse un volcan en éruption, la lave lui lèche les bottes.
lune|Premiers pas sur la Lune : 19..|1969|69, CHAPEAU : Armstrong soulève son casque comme un chapeau pour saluer.
peine|Abolition de la peine de mort en France : 19..|1981|81, PHOTO : Badinter prend la guillotine en photo pour le musée.
berlin|Chute du mur de Berlin : 19..|1989|89, VIP : chacun passe le mur par l’entrée VIP, à coups de pioche.
euro|Pièces et billets en euros : 20..|2002|02, SAUNA : vos francs fondent au sauna et ressortent en euros.`;

const CAPITALES = `
australie|Australie|Canberra|Un kangourou marche au bras d’une CANNE et d’un ours BERRA-ché : canne, berra.
canada|Canada|Ottawa|Un caribou à la patinoire crie : « Ôte ta ouate, à moi ! »
turquie|Turquie|Ankara|Un kebab jette l’ANCRE dans un CARAfon : ancre, cara.
bresil|Brésil|Brasilia|Un footballeur danse les BRAS en l’air, avec Lilia sur le dos.
suisse|Suisse|Berne|Le fromager vous BERNE : il ne vend que les trous.
nz|Nouvelle-Zélande|Wellington|Un kiwi patauge dans des bottes WELLINGTON trop grandes.
maroc|Maroc|Rabat|Au souk, le tapis volant est en RABAIS : le vendeur rabat le prix.
kazakhstan|Kazakhstan|Astana|Un cavalier s’arrête net dans la steppe : « HASTA la vista, Ana ! »
vietnam|Viêt Nam|Hanoï|Un âne se NOIE dans son bol de soupe : âne, noie.
pakistan|Pakistan|Islamabad|Au pied du K2, un guide montre la pancarte ISLAM À BÂBORD.
philippines|Philippines|Manille|Des pêcheurs jouent à la MANILLE sur leur pirogue.
mongolie|Mongolie|Oulan-Bator|Devant la yourte, OÙ L’ENfant BAT un TAUReau à la lutte.
islande|Islande|Reykjavik|Au bord du geyser, REX, YA VITE sauté : le chien est trempé.
finlande|Finlande|Helsinki|Dans le sauna, on demande : « ELLE SINKe ou elle nage ? »
norvege|Norvège|Oslo|Un saumon sort de l’EAU avec un OS dans la gueule : os, l’eau.
slovenie|Slovénie|Ljubljana|Un ours LOUBLIe ANA au bord du lac : loubli, Ana.
slovaquie|Slovaquie|Bratislava|Un géant se LAVE les BRAS dans le Danube : bras, tisse, lava.
croatie|Croatie|Zagreb|Un dalmatien ZIGZAGUE jusqu’à la GRÈVE : zag, grève.
bulgarie|Bulgarie|Sofia|SOFIA avale un yaourt géant sur son SOFA.
kenya|Kenya|Nairobi|Un lion au NEZ RÔTI fait son jogging : nez, rôti, Nairobi.
ethiopie|Éthiopie|Addis-Abeba|Un marathonien fait une ADDITION en courant après son BÉBÉ.
perou|Pérou|Lima|Un lama se LIME les ongles sur le Machu Picchu.
equateur|Équateur|Quito|Une tortue QUITTE l’EAU juste sur la ligne de l’équateur.
nepal|Népal|Katmandou|QUATRE MANDOlines montent l’Everest : quat’, mandou.`;

const ANGLAIS = `
actually|actually|en fait|Vous croyez voir un ACTEUR actuel. EN FAIT, c’est un mannequin de cire.
eventually|eventually|finalement|L’éventail bat, bat, bat, et FINALEMENT le mur tombe.
library|a library|une bibliothèque|Au lieu de vendre, le LIBRAIRE prête tout : c’est devenu une BIBLIOTHÈQUE.
sensible|sensible|raisonnable|La personne trop sensible pleure. Sa jumelle RAISONNABLE apporte un parapluie.
sensitive|sensitive|sensible|Un cactus SENSIBLE pleure quand on le touche.
currently|currently|actuellement|Le COURANT passe EN CE MOMENT : vos cheveux se dressent.
attend|to attend|assister à|Vous n’attendez plus : la porte s’ouvre et vous ASSISTEZ au spectacle.
assist|to assist|aider|Un footballeur fait une passe décisive : il AIDE son équipe.
deception|a deception|une tromperie|Le magicien ouvre la boîte : TROMPERIE, elle a un double fond.
demand|to demand|exiger|Le client ne demande pas, il tape du poing : il EXIGE.
pretend|to pretend|faire semblant|Le faux prétendant FAIT SEMBLANT de jouer du violon.
achieve|to achieve|réussir, accomplir|L’alpiniste n’achève personne : il plante le drapeau, il a RÉUSSI.
location|a location|un lieu|Impossible de louer : c’est juste un LIEU, une croix sur la carte.
journey|a journey|un voyage|Votre JOURNÉE commence en pyjama et finit en VOYAGE à Tokyo.
lecture|a lecture|une conférence|Il voulait lire au lit, mais 300 personnes assistent à la CONFÉRENCE.
chance|a chance|une occasion, une possibilité|Un train passe au ralenti, porte ouverte : c’est l’OCCASION, sautez.
issue|an issue|un problème|Pas d’issue de secours : voilà le PROBLÈME.
support|to support|soutenir|Vous ne supportez pas ce mur, vous le SOUTENEZ à bout de bras.
resume|to resume|reprendre|Le film résumé en une phrase ? Non, on appuie sur lecture et il REPREND.
comprehensive|comprehensive|complet, exhaustif|Le guide compréhensif pèse dix kilos : il est COMPLET, jusqu’à la dernière vis.`;

const RANGS = `
p1|La planète n° 1 en partant du Soleil|Mercure|1, BOUGIE : la flamme chauffe un vieux thermomètre à mercure, qui éclate.
p2|La planète n° 2 en partant du Soleil|Vénus|2, CYGNE : une déesse sort de l’eau à cheval sur un cygne.
p3|La planète n° 3 en partant du Soleil|Terre|3, TRIDENT : on plante un trident dans la terre, elle crie.
p4|La planète n° 4 en partant du Soleil|Mars|4, TRÈFLE : une barre chocolatée pousse au milieu des trèfles rouges.
p5|La planète n° 5 en partant du Soleil|Jupiter|5, MAIN : une main géante lance la foudre du roi des dieux.
p6|La planète n° 6 en partant du Soleil|Saturne|6, CERISE : la cerise fait tourner un hula-hoop, c’est son anneau.
p7|La planète n° 7 en partant du Soleil|Uranus|7, FAUX : la faux roule couchée sur le côté, comme la planète.
p8|La planète n° 8 en partant du Soleil|Neptune|8, SABLIER : le sablier se remplit d’eau de mer, un dieu barbu y nage.
v1|Le 1er président de la Ve République|Charles de Gaulle|1, BOUGIE : une bougie immense porte un képi.
v2|Le 2e président de la Ve République|Georges Pompidou|2, CYGNE : un cygne niche dans les tuyaux colorés du Centre Pompidou.
v3|Le 3e président de la Ve République|Valéry Giscard d’Estaing|3, TRIDENT : un trident joue de l’accordéon.
v4|Le 4e président de la Ve République|François Mitterrand|4, TRÈFLE : un trèfle pousse dans la pyramide du Louvre.
v5|Le 5e président de la Ve République|Jacques Chirac|5, MAIN : une main serre mille mains et croque une pomme.
v6|Le 6e président de la Ve République|Nicolas Sarkozy|6, CERISE : une cerise fait son jogging au pas de course.
v7|Le 7e président de la Ve République|François Hollande|7, FAUX : une faux moissonne un champ de tulipes de Hollande.
v8|Le 8e président de la Ve République|Emmanuel Macron|8, SABLIER : le sablier contient des macarons, il en tombe un par an.`;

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
  { id: 'dates', nom: 'Dates d’histoire', aide: 'les deux derniers chiffres en image', lecon: 'majeur', cartes: lire('dates', DATES) },
  { id: 'capitales', nom: 'Capitales', aide: 'le nom devient un son, puis une scène', lecon: 'vocabulaire', question: 'Quelle est la capitale ?', cartes: lire('capitales', CAPITALES) },
  { id: 'anglais', nom: 'Faux amis anglais', aide: '20 mots qui piègent', lecon: 'vocabulaire', question: 'Que veut dire ce mot ?', cartes: lire('anglais', ANGLAIS) },
  { id: 'rangs', nom: 'Planètes et présidents', aide: 'trouver le n° 5 sans réciter', lecon: 'crochets', cartes: lire('rangs', RANGS) },
];
