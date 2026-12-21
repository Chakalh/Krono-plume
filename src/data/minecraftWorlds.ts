import { EraId } from '../types';

export type TileKind =
  | 'grass'
  | 'cobble'
  | 'dirt'
  | 'stone_wall'
  | 'bastille'
  | 'water'
  | 'bridge'
  | 'tree'
  | 'flower'
  | 'torch';

export type MinecraftQuestKind = 'date_input' | 'choice' | 'read_unlock';

export interface MinecraftStage {
  id: string;
  order: 1 | 2 | 3;
  title: string;
  npcLabel: string;
  spriteKind: 'bastille_gate' | 'king' | 'lectern' | 'fire' | 'monument' | 'scroll' | 'castle' | 'press' | 'rocket';
  x: number;
  y: number;
  kind: MinecraftQuestKind;
  prompt: string;
  contextLine: string;
  hint: string;
  // For date_input
  acceptedAnswers?: string[];
  displayAnswer?: string;
  // For choice
  options?: string[];
  correctIndex?: number;
  // For read_unlock
  readingTitle?: string;
  readingLines?: string[];
  readingQuestion?: string;
  readingOptions?: string[];
  readingCorrectIndex?: number;
  successMessage: string;
  wrongExplanation: string;
  rewardXp: number;
  rewardFeathers: number;
}

export interface MinecraftWorld {
  eraId: EraId;
  title: string;
  heroName: string;
  heroSubtitle: string;
  skyTop: string;
  skyBottom: string;
  introLine: string;
  spawn: { x: number; y: number };
  /** 6 rows x 10 cols */
  grid: TileKind[][];
  stages: MinecraftStage[];
  chaseNpc?: {
    stageOrder: 2;
    waypoints: { x: number; y: number }[];
  };
  finaleMessage: string;
}

const G: TileKind = 'grass';
const C: TileKind = 'cobble';
const D: TileKind = 'dirt';
const W: TileKind = 'stone_wall';
const B: TileKind = 'bastille';
const A: TileKind = 'water';
const R: TileKind = 'bridge';
const T: TileKind = 'tree';
const F: TileKind = 'flower';
const O: TileKind = 'torch';

export const MINECRAFT_WORLDS: Record<EraId, MinecraftWorld> = {
  revolution: {
    eraId: 'revolution',
    title: 'Révolution française',
    heroName: 'Sans-Culotte',
    heroSubtitle: 'Citoyen de Paris · 1789',
    skyTop: '#7BAAD4',
    skyBottom: '#D6E4EE',
    introLine: 'Marche jusqu’aux blocs dorés pour prendre la Bastille, poursuivre Louis XVI et lire la Déclaration des droits de l’homme !',
    spawn: { x: 1, y: 4 },
    grid: [
      [W, B, B, B, W, T, G, G, W, W],
      [C, C, O, C, C, D, D, D, C, C],
      [C, F, C, C, D, D, F, D, C, C],
      [A, A, R, A, A, D, T, D, O, C],
      [C, C, C, D, D, D, D, D, C, C],
      [T, C, C, G, G, T, G, C, C, F],
    ],
    chaseNpc: {
      stageOrder: 2,
      waypoints: [
        { x: 5, y: 2 },
        { x: 6, y: 1 },
        { x: 6, y: 2 },
        { x: 5, y: 1 },
      ],
    },
    stages: [
      {
        id: 'rev-s1',
        order: 1,
        title: 'La prise de la Bastille',
        npcLabel: 'Forteresse de la Bastille',
        spriteKind: 'bastille_gate',
        x: 2,
        y: 1,
        kind: 'date_input',
        prompt: 'Tu incarnes un sans-culotte devant la Bastille. Donne la date exacte de la prise de la Bastille pour ouvrir la porte !',
        contextLine: 'À Paris, la foule se rassemble devant la forteresse royale pour récupérer de la poudre.',
        hint: 'En été 1789, jour de la fête nationale française (format : 14 juillet 1789).',
        acceptedAnswers: ['14 juillet 1789', '14/07/1789', '14-07-1789', '14 07 1789', '14 juillet'],
        displayAnswer: '14 juillet 1789',
        successMessage: 'Boum ! Les blocs de la Bastille cèdent. La route vers le roi est ouverte !',
        wrongExplanation: 'La prise de la Bastille a eu lieu le 14 juillet 1789, une date devenue fête nationale.',
        rewardXp: 30,
        rewardFeathers: 20,
      },
      {
        id: 'rev-s2',
        order: 2,
        title: 'Poursuivre Louis XVI',
        npcLabel: 'Louis XVI en fuite',
        spriteKind: 'king',
        x: 5,
        y: 2,
        kind: 'choice',
        prompt: 'Tu rattrapes le carrosse de Louis XVI qui tente de quitter la France. Dans quelle ville est-il arrêté en juin 1791 ?',
        contextLine: 'Le roi voyage déguisé avec sa famille vers l’est du royaume.',
        hint: 'Cette petite ville de la Meuse porte le nom de « fuite à ... ».',
        options: ['Varennes', 'Marseille', 'Bordeaux', 'Lille'],
        correctIndex: 0,
        successMessage: 'Halte ! Louis XVI est reconnu et arrêté à Varennes. Direction l’Assemblée !',
        wrongExplanation: 'En juin 1791, la famille royale a été stoppée à Varennes (en Argonne) avant de rentrer à Paris.',
        rewardXp: 35,
        rewardFeathers: 25,
      },
      {
        id: 'rev-s3',
        order: 3,
        title: 'Déclaration des droits de l’homme',
        npcLabel: 'Pupitre de l’Assemblée',
        spriteKind: 'lectern',
        x: 8,
        y: 1,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute les premières phrases de la Déclaration des droits de l’homme et du citoyen (1789) pour débloquer la victoire !',
        contextLine: 'Adoptée en août 1789, elle pose les grands principes de liberté et d’égalité.',
        hint: 'Lis lentement ou clique sur « Écouter » puis réponds à la question.',
        readingTitle: 'Article 1er — Déclaration des droits de l’homme et du citoyen (1789)',
        readingLines: [
          'Les hommes naissent et demeurent libres et égaux en droits.',
          'Les distinctions sociales ne peuvent être fondées que sur l’utilité commune.',
        ],
        readingQuestion: 'Selon l’Article 1er, comment naissent tous les humains ?',
        readingOptions: [
          'Libres et égaux en droits',
          'Avec des privilèges différents',
          'Soumis à un seul seigneur',
        ],
        readingCorrectIndex: 0,
        successMessage: 'Bravo citoyen ! La Déclaration est proclamée et le chapitre Révolution est remporté !',
        wrongExplanation: 'L’article 1er affirme : « Les hommes naissent et demeurent libres et égaux en droits. »',
        rewardXp: 45,
        rewardFeathers: 35,
      },
    ],
    finaleMessage: 'Tu as pris la Bastille, rattrapé Louis XVI à Varennes et proclamé la Déclaration de 1789 !',
  },

  prehistoire: {
    eraId: 'prehistoire',
    title: 'Préhistoire',
    heroName: 'Artiste de Lascaux',
    heroSubtitle: 'Tailleur de silex',
    skyTop: '#90B5C7',
    skyBottom: '#E3DEC9',
    introLine: 'Allume le feu, retrouve la grotte ornée et lis le récit des premiers artistes.',
    spawn: { x: 1, y: 4 },
    grid: [
      [T, G, G, W, W, W, T, G, G, G],
      [G, D, D, D, G, D, D, D, F, G],
      [T, D, O, D, G, D, T, D, G, T],
      [G, G, D, D, D, D, G, D, D, G],
      [G, D, D, F, G, G, D, D, G, T],
      [T, G, G, G, A, A, G, G, T, T],
    ],
    stages: [
      {
        id: 'pre-s1',
        order: 1,
        title: 'Maîtriser le feu',
        npcLabel: 'Foyer du campement',
        spriteKind: 'fire',
        x: 2,
        y: 2,
        kind: 'choice',
        prompt: 'Quel outil permet de tailler la pierre et d’obtenir des étincelles au Paléolithique ?',
        contextLine: 'La nuit tombe, le campement a besoin de chaleur et de lumière.',
        hint: 'C’est une pierre très dure qui coupe et fait des étincelles.',
        options: ['Le silex', 'Le plastique', 'Le verre soufflé'],
        correctIndex: 0,
        successMessage: 'Le feu s’allume ! Tu peux explorer la vallée.',
        wrongExplanation: 'Les hommes préhistoriques taillaient le silex pour fabriquer leurs outils et allumer le feu.',
        rewardXp: 25,
        rewardFeathers: 18,
      },
      {
        id: 'pre-s2',
        order: 2,
        title: 'Entrer dans Lascaux',
        npcLabel: 'Grotte ornée',
        spriteKind: 'monument',
        x: 5,
        y: 1,
        kind: 'choice',
        prompt: 'Quelle scène célèbre est peinte sur les murs de la grotte de Lascaux ?',
        contextLine: 'Les parois s’illuminent grâce à ta lampe à graisse.',
        hint: 'Les artistes représentaient surtout la faune de leur époque.',
        options: ['Des taureaux et des chevaux', 'Des châteaux forts', 'Des trains à vapeur'],
        correctIndex: 0,
        successMessage: 'Magnifique découverte ! Cap sur la salle des récits.',
        wrongExplanation: 'Lascaux est célèbre pour ses peintures de chevaux, taureaux, cerfs et aurochs.',
        rewardXp: 30,
        rewardFeathers: 22,
      },
      {
        id: 'pre-s3',
        order: 3,
        title: 'La voix des premiers artistes',
        npcLabel: 'Pierre gravée',
        spriteKind: 'lectern',
        x: 8,
        y: 3,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute ce court passage sur l’art rupestre pour terminer le chapitre.',
        contextLine: 'Il y a environ 17 000 ans, l’art racontait déjà le monde.',
        hint: 'Écoute ou lis la phrase puis réponds à la question.',
        readingTitle: 'Récit des grottes',
        readingLines: [
          'À la lueur vacillante des lampes à graisse, les artistes de Lascaux utilisaient de l’ocre rouge et du charbon noir.',
          'Ils dessinaient les animaux en mouvement sur le relief naturel de la roche.',
        ],
        readingQuestion: 'Quelle matière noire utilisaient les artistes ?',
        readingOptions: ['Le charbon', 'Le feutre', 'L’encre d’imprimerie'],
        readingCorrectIndex: 0,
        successMessage: 'Chapitre Préhistoire terminé avec brio !',
        wrongExplanation: 'Les couleurs venaient de la nature : l’ocre rouge et le charbon noir.',
        rewardXp: 40,
        rewardFeathers: 30,
      },
    ],
    finaleMessage: 'Le feu brille, les peintures de Lascaux vivent et tu as débloqué la Préhistoire !',
  },

  antiquite: {
    eraId: 'antiquite',
    title: 'Antiquité',
    heroName: 'Scribe romain',
    heroSubtitle: 'Bâtisseur & lettré',
    skyTop: '#7EAED9',
    skyBottom: '#E6DFC8',
    introLine: 'Traverse le pont, retrouve la date d’Alésia et lis la phrase sur l’écriture.',
    spawn: { x: 1, y: 4 },
    grid: [
      [W, W, G, G, T, G, W, W, W, T],
      [C, C, C, D, D, D, C, C, C, G],
      [G, F, C, A, A, A, R, A, C, G],
      [G, G, C, C, C, C, C, C, C, G],
      [T, D, D, C, F, G, O, D, D, T],
      [G, G, G, G, G, G, G, G, G, G],
    ],
    stages: [
      {
        id: 'ant-s1',
        order: 1,
        title: 'L’invention de l’écriture',
        npcLabel: 'Tablette d’argile',
        spriteKind: 'scroll',
        x: 2,
        y: 1,
        kind: 'choice',
        prompt: 'Pourquoi l’invention de l’écriture marque-t-elle le début de l’Antiquité ?',
        contextLine: 'Des signes gravés permettent de garder la trace des lois et des récoltes.',
        hint: 'Elle sépare la Préhistoire de l’Histoire.',
        options: ['Elle permet de laisser des traces écrites', 'Elle remplace l’agriculture', 'Elle invente la vapeur'],
        correctIndex: 0,
        successMessage: 'Exact ! Les scribes t’ouvrent la voie romaine.',
        wrongExplanation: 'L’écriture marque le passage de la Préhistoire à l’Histoire vers −3 300.',
        rewardXp: 25,
        rewardFeathers: 18,
      },
      {
        id: 'ant-s2',
        order: 2,
        title: 'Le siège d’Alésia',
        npcLabel: 'Fortin gaulois',
        spriteKind: 'bastille_gate',
        x: 5,
        y: 1,
        kind: 'date_input',
        prompt: 'En quelle année Vercingétorix a-t-il affronté Jules César à Alésia ?',
        contextLine: 'La Gaule et Rome s’affrontent lors d’une bataille décisive.',
        hint: 'C’est une date avant J.-C. très connue : 52 avant J.-C.',
        acceptedAnswers: ['-52', '52 av jc', '52 avant jc', '52 avant j.-c.', '52 av. j.-c.', '52'],
        displayAnswer: '−52 (52 av. J.-C.)',
        successMessage: 'Bien vu ! Le pont vers la bibliothèque est libre.',
        wrongExplanation: 'La bataille d’Alésia s’est déroulée en 52 avant J.-C.',
        rewardXp: 30,
        rewardFeathers: 25,
      },
      {
        id: 'ant-s3',
        order: 3,
        title: 'L’eau et les cités',
        npcLabel: 'Forum romain',
        spriteKind: 'lectern',
        x: 8,
        y: 3,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute ce passage sur le pont du Gard pour débloquer la victoire.',
        contextLine: 'Les ingénieurs romains transportaient l’eau sur des kilomètres.',
        hint: 'Lis ou écoute la phrase puis réponds.',
        readingTitle: 'L’art des aqueducs',
        readingLines: [
          'Le pont du Gard soutient un aqueduc qui acheminait de l’eau douce vers la ville de Nîmes.',
          'Sa légère pente permettait à l’eau de couler naturellement grâce à la gravité.',
        ],
        readingQuestion: 'Vers quelle ville l’aqueduc menait-il l’eau ?',
        readingOptions: ['Nîmes', 'Paris', 'Montréal'],
        readingCorrectIndex: 0,
        successMessage: 'Bravo ! Le chapitre Antiquité est conquis.',
        wrongExplanation: 'Le pont du Gard alimentait la ville romaine de Nîmes.',
        rewardXp: 40,
        rewardFeathers: 30,
      },
    ],
    finaleMessage: 'Tablettes, voies romaines et pont du Gard : l’Antiquité n’a plus de secrets !',
  },

  moyen_age: {
    eraId: 'moyen_age',
    title: 'Moyen Âge',
    heroName: 'Enlumineur',
    heroSubtitle: 'Copiste du scriptorium',
    skyTop: '#7E9EB8',
    skyBottom: '#D6DFD8',
    introLine: 'Traverse le pont-levis, déjoue le siège du château et lis la page du manuscrit.',
    spawn: { x: 1, y: 4 },
    grid: [
      [W, W, B, W, T, G, G, W, W, W],
      [C, C, C, C, D, D, D, C, C, C],
      [A, A, R, A, D, O, D, C, F, C],
      [C, C, C, C, D, D, D, C, C, C],
      [G, D, D, C, G, T, G, D, D, G],
      [T, G, G, G, G, G, T, G, F, G],
    ],
    stages: [
      {
        id: 'moy-s1',
        order: 1,
        title: 'Les remparts du château',
        npcLabel: 'Donjon médiéval',
        spriteKind: 'castle',
        x: 2,
        y: 1,
        kind: 'choice',
        prompt: 'Comment appelle-t-on le fossé rempli d’eau qui entoure un château fort ?',
        contextLine: 'Le pont-levis s’abaisse seulement pour les visiteurs avertis.',
        hint: 'Ce mot commence par la lettre « d ».',
        options: ['Les douves', 'Les remparts', 'Les créneaux'],
        correctIndex: 0,
        successMessage: 'Le pont-levis s’abaisse ! En route vers la cité.',
        wrongExplanation: 'Les douves sont les fossés (souvent remplis d’eau) protégeant le château fort.',
        rewardXp: 25,
        rewardFeathers: 18,
      },
      {
        id: 'moy-s2',
        order: 2,
        title: 'Savoirs du monde',
        npcLabel: 'Caravane de Tombouctou',
        spriteKind: 'scroll',
        x: 5,
        y: 1,
        kind: 'choice',
        prompt: 'Pour quoi la ville de Tombouctou était-elle célèbre au Moyen Âge ?',
        contextLine: 'Des voyageurs venus de loin apportent des livres précieux.',
        hint: 'On y copiait et conservait des milliers de textes savants.',
        options: ['Ses bibliothèques et manuscrits', 'Ses gratte-ciel en acier', 'Ses fusées'],
        correctIndex: 0,
        successMessage: 'Exact ! Les savants t’ouvrent les portes du scriptorium.',
        wrongExplanation: 'Tombouctou était un grand centre de savoir grâce à ses bibliothèques et manuscrits.',
        rewardXp: 30,
        rewardFeathers: 24,
      },
      {
        id: 'moy-s3',
        order: 3,
        title: 'La plume et le parchemin',
        npcLabel: 'Pupitre du moine',
        spriteKind: 'lectern',
        x: 8,
        y: 1,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute ce passage sur le travail des moines copistes.',
        contextLine: 'Avant l’imprimerie, chaque livre était un trésor recopié à la main.',
        hint: 'Lis ou écoute tranquillement avant de répondre.',
        readingTitle: 'Dans le scriptorium',
        readingLines: [
          'Dans le silence de l’abbaye, les moines recopiaient patiemment les manuscrits à la plume.',
          'Les enluminures dorées illuminaient la première lettre de chaque chapitre.',
        ],
        readingQuestion: 'Avec quoi les moines recopiaient-ils les livres ?',
        readingOptions: ['À la plume', 'Avec un clavier', 'Avec un photocopieur'],
        readingCorrectIndex: 0,
        successMessage: 'Magnifique ! Le chapitre Moyen Âge est validé.',
        wrongExplanation: 'Les moines copistes écrivaient à la plume sur du parchemin.',
        rewardXp: 40,
        rewardFeathers: 30,
      },
    ],
    finaleMessage: 'Château franchi, manuscrits découverts : bravo, grand enlumineur !',
  },

  renaissance: {
    eraId: 'renaissance',
    title: 'Renaissance',
    heroName: 'Imprimeur',
    heroSubtitle: 'Compagnon de Gutenberg',
    skyTop: '#7EA5CC',
    skyBottom: '#ECE0C6',
    introLine: 'Passe à l’atelier de Gutenberg, repère 1608 à Québec et lis le texte humaniste.',
    spawn: { x: 1, y: 4 },
    grid: [
      [G, G, W, W, W, G, A, A, G, G],
      [C, C, C, D, D, D, R, D, C, C],
      [C, O, C, F, D, G, A, D, C, C],
      [C, C, C, D, D, D, R, D, O, C],
      [G, D, D, D, T, G, A, G, C, C],
      [T, G, F, G, G, G, A, G, G, T],
    ],
    stages: [
      {
        id: 'ren-s1',
        order: 1,
        title: 'L’atelier de Gutenberg',
        npcLabel: 'Presse à imprimer',
        spriteKind: 'press',
        x: 2,
        y: 1,
        kind: 'choice',
        prompt: 'Quelle invention de Gutenberg vers 1450 bouleverse la diffusion des idées ?',
        contextLine: 'Des caractères en métal mobiles sont rangés sur la table.',
        hint: 'Elle permet de fabriquer des centaines de livres identiques.',
        options: ['L’imprimerie à caractères mobiles', 'Le téléphone', 'La voiture électrique'],
        correctIndex: 0,
        successMessage: 'La presse tourne ! En route vers les grands voyages.',
        wrongExplanation: 'Gutenberg a perfectionné l’imprimerie à caractères mobiles vers 1450.',
        rewardXp: 25,
        rewardFeathers: 18,
      },
      {
        id: 'ren-s2',
        order: 2,
        title: 'Cap sur la Nouvelle-France',
        npcLabel: 'Navire de Champlain',
        spriteKind: 'monument',
        x: 5,
        y: 1,
        kind: 'date_input',
        prompt: 'En quelle année Samuel de Champlain fonde-t-il la ville de Québec ?',
        contextLine: 'Le fleuve Saint-Laurent ouvre la route vers l’Amérique francophone.',
        hint: 'Au tout début du XVIIe siècle (4 chiffres : 1608).',
        acceptedAnswers: ['1608'],
        displayAnswer: '1608',
        successMessage: 'Cap validé ! Direction la bibliothèque humaniste.',
        wrongExplanation: 'Samuel de Champlain a fondé la ville de Québec en 1608.',
        rewardXp: 35,
        rewardFeathers: 25,
      },
      {
        id: 'ren-s3',
        order: 3,
        title: 'L’esprit des humanistes',
        npcLabel: 'Pupitre de la Loire',
        spriteKind: 'lectern',
        x: 8,
        y: 1,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute ce texte sur la curiosité à la Renaissance.',
        contextLine: 'Les savants observent le ciel, la nature et les textes anciens.',
        hint: 'Lis ou écoute la phrase puis réponds.',
        readingTitle: 'La passion d’apprendre',
        readingLines: [
          'À la Renaissance, les humanistes placent la curiosité et l’éducation au cœur de la société.',
          'Grâce aux livres imprimés, les découvertes scientifiques voyagent plus vite que jamais.',
        ],
        readingQuestion: 'Qu’est-ce qui fait voyager les découvertes plus vite ?',
        readingOptions: ['Les livres imprimés', 'Les signaux de fumée', 'Les chevaux de bois'],
        readingCorrectIndex: 0,
        successMessage: 'Bravo ! Le chapitre Renaissance est accompli.',
        wrongExplanation: 'Les livres imprimés permettaient de diffuser les idées à grande échelle.',
        rewardXp: 40,
        rewardFeathers: 30,
      },
    ],
    finaleMessage: 'L’imprimerie tourne et la francophonie relie les continents !',
  },

  contemporain: {
    eraId: 'contemporain',
    title: 'XXe & Monde contemporain',
    heroName: 'Messager de la Paix',
    heroSubtitle: 'Explorateur moderne',
    skyTop: '#6A93B8',
    skyBottom: '#D4DFE8',
    introLine: 'Retrouve la date d’Apollo 11, relie la francophonie et lis la Déclaration de 1948.',
    spawn: { x: 1, y: 4 },
    grid: [
      [C, C, C, C, G, G, C, C, C, C],
      [C, O, C, D, D, D, D, C, O, C],
      [C, C, C, D, T, G, D, C, C, C],
      [G, G, D, D, D, D, D, D, G, G],
      [C, C, D, G, F, G, G, C, C, C],
      [C, C, C, G, G, G, C, C, C, T],
    ],
    stages: [
      {
        id: 'con-s1',
        order: 1,
        title: 'Premier pas sur la Lune',
        npcLabel: 'Fusée Apollo 11',
        spriteKind: 'rocket',
        x: 2,
        y: 1,
        kind: 'date_input',
        prompt: 'En quelle année l’être humain a-t-il marché sur la Lune pour la première fois ?',
        contextLine: 'Des millions de téléspectateurs regardent l’événement en direct.',
        hint: 'À la fin des années 1960 (1969).',
        acceptedAnswers: ['1969', '20 juillet 1969', '21 juillet 1969', 'juillet 1969'],
        displayAnswer: '1969 (21 juillet 1969 en France)',
        successMessage: 'Décollage réussi ! Cap sur le carrefour des langues.',
        wrongExplanation: 'La mission Apollo 11 a posé les premiers humains sur la Lune en juillet 1969.',
        rewardXp: 30,
        rewardFeathers: 22,
      },
      {
        id: 'con-s2',
        order: 2,
        title: 'La paix entre les nations',
        npcLabel: 'Assemblée mondiale',
        spriteKind: 'monument',
        x: 5,
        y: 1,
        kind: 'choice',
        prompt: 'Quelle organisation internationale est fondée en 1945 pour défendre la paix ?',
        contextLine: 'Après la Seconde Guerre mondiale, les pays cherchent à dialoguer.',
        hint: 'Elle regroupe presque tous les États du monde (sigle en 3 lettres).',
        options: ['L’ONU', 'La Ligue des chevaliers', 'La Bastille'],
        correctIndex: 0,
        successMessage: 'Exact ! L’ONU œuvre pour le dialogue et la paix.',
        wrongExplanation: 'L’Organisation des Nations unies (ONU) a été créée en 1945.',
        rewardXp: 30,
        rewardFeathers: 22,
      },
      {
        id: 'con-s3',
        order: 3,
        title: 'Déclaration universelle (1948)',
        npcLabel: 'Pupitre de la Paix',
        spriteKind: 'lectern',
        x: 8,
        y: 1,
        kind: 'read_unlock',
        prompt: 'Lis à voix haute l’article 1er de la Déclaration universelle de 1948.',
        contextLine: 'Adoptée à Paris en 1948, elle s’inspire de celle de 1789 pour le monde entier.',
        hint: 'Lis ou écoute la phrase puis réponds à la question.',
        readingTitle: 'Article 1er — Déclaration universelle (1948)',
        readingLines: [
          'Tous les êtres humains naissent libres et égaux en dignité et en droits.',
          'Ils doivent agir les uns envers les autres dans un esprit de fraternité.',
        ],
        readingQuestion: 'Dans quel esprit devons-nous agir les uns envers les autres ?',
        readingOptions: ['Dans un esprit de fraternité', 'En s’ignorant', 'Dans la colère'],
        readingCorrectIndex: 0,
        successMessage: 'Félicitations ! Tu as complété toute l’aventure contemporaine !',
        wrongExplanation: 'L’article 1er appelle chacun à agir « dans un esprit de fraternité ».',
        rewardXp: 45,
        rewardFeathers: 35,
      },
    ],
    finaleMessage: 'De la Lune à la Déclaration universelle : tu es un véritable gardien du temps !',
  },
};

export const MINECRAFT_ERA_ORDER: EraId[] = [
  'revolution',
  'prehistoire',
  'antiquite',
  'moyen_age',
  'renaissance',
  'contemporain',
];

export function isWalkableTile(tile: TileKind): boolean {
  return tile !== 'stone_wall' && tile !== 'bastille' && tile !== 'water' && tile !== 'tree';
}
