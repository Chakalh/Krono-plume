import { EraId } from '../types';

export type RelicRarity = 'commune' | 'rare' | 'precieuse';

export interface RelicItem {
  id: string;
  eraId: EraId;
  title: string;
  dateLabel: string;
  rarity: RelicRarity;
  cost: number;
  description: string;
  shortCode: string;
}

export const RELIC_RARITY_LABELS: Record<RelicRarity, { label: string; color: string }> = {
  commune: { label: 'Curiosité', color: 'var(--cp-ink-muted)' },
  rare: { label: 'Pièce rare', color: 'var(--cp-accent)' },
  precieuse: { label: 'Trésor précieux', color: 'var(--cp-amber)' },
};

export const RELICS: RelicItem[] = [
  // Préhistoire
  {
    id: 'rel-pre-1',
    eraId: 'prehistoire',
    title: 'Lampe à graisse de Lascaux',
    dateLabel: 'Vers −17 000',
    rarity: 'commune',
    cost: 40,
    shortCode: 'LG',
    description: 'Une pierre creusée qui éclairait les artistes au fond des grottes ornées.',
  },
  {
    id: 'rel-pre-2',
    eraId: 'prehistoire',
    title: 'Biface taillé en silex',
    dateLabel: 'Paléolithique',
    rarity: 'rare',
    cost: 65,
    shortCode: 'BS',
    description: 'Outil polyvalent finement taillé sur ses deux faces par les premiers artisans.',
  },
  // Antiquité
  {
    id: 'rel-ant-1',
    eraId: 'antiquite',
    title: 'Rouleau de papyrus',
    dateLabel: 'IIIe s. av. J.-C.',
    rarity: 'commune',
    cost: 45,
    shortCode: 'RP',
    description: 'Feuilles légères assemblées sur les rives du Nil pour préserver les récits et les sciences.',
  },
  {
    id: 'rel-ant-2',
    eraId: 'antiquite',
    title: 'Maquette du pont du Gard',
    dateLabel: 'Ier siècle',
    rarity: 'precieuse',
    cost: 95,
    shortCode: 'PG',
    description: 'Chef-d’œuvre d’ingénierie romaine acheminant l’eau douce sur trois étages d’arches.',
  },
  // Moyen Âge
  {
    id: 'rel-moy-1',
    eraId: 'moyen_age',
    title: 'Plume d’enlumineur',
    dateLabel: 'XIIIe siècle',
    rarity: 'commune',
    cost: 45,
    shortCode: 'PE',
    description: 'Plume taillée avec soin dans le silence du scriptorium pour décorer les manuscrits.',
  },
  {
    id: 'rel-moy-2',
    eraId: 'moyen_age',
    title: 'Astrolabe de Tombouctou',
    dateLabel: 'XIVe siècle',
    rarity: 'precieuse',
    cost: 95,
    shortCode: 'AT',
    description: 'Instrument de laiton utilisé par les savants pour lire la hauteur des étoiles.',
  },
  // Renaissance
  {
    id: 'rel-ren-1',
    eraId: 'renaissance',
    title: 'Caractère mobile de Gutenberg',
    dateLabel: 'Vers 1450',
    rarity: 'rare',
    cost: 65,
    shortCode: 'CM',
    description: 'Petite lettre en métal qui permit de multiplier les livres à travers toute l’Europe.',
  },
  {
    id: 'rel-ren-2',
    eraId: 'renaissance',
    title: 'Boussole de Champlain',
    dateLabel: '1608',
    rarity: 'precieuse',
    cost: 95,
    shortCode: 'BC',
    description: 'Aiguille aimantée qui guida les cartes et les voyages vers le fleuve Saint-Laurent.',
  },
  // Révolution & XIXe
  {
    id: 'rel-rev-1',
    eraId: 'revolution',
    title: 'Cocarde tricolore',
    dateLabel: '1789',
    rarity: 'commune',
    cost: 45,
    shortCode: 'CT',
    description: 'Ruban plissé bleu, blanc et rouge devenu symbole de la Révolution française.',
  },
  {
    id: 'rel-rev-2',
    eraId: 'revolution',
    title: 'Billet de train à vapeur',
    dateLabel: 'XIXe siècle',
    rarity: 'rare',
    cost: 70,
    shortCode: 'TV',
    description: 'Témoin d’une époque où les chemins de fer rapprochent villes et campagnes.',
  },
  // Contemporain
  {
    id: 'rel-con-1',
    eraId: 'contemporain',
    title: 'Insigne d’Apollo 11',
    dateLabel: '1969',
    rarity: 'precieuse',
    cost: 100,
    shortCode: 'A11',
    description: 'Souvenir symbolique des premiers pas humains sur la Lune suivis dans le monde entier.',
  },
  {
    id: 'rel-con-2',
    eraId: 'contemporain',
    title: 'Carnet de la francophonie',
    dateLabel: 'XXe–XXIe siècle',
    rarity: 'rare',
    cost: 70,
    shortCode: 'CF',
    description: 'Recueil de voix et de poèmes venus d’Afrique, d’Amérique, d’Europe et d’Asie.',
  },
];

export type NotebookThemeId = 'ivoire' | 'bleu_scribe' | 'vert_biblio' | 'ambre_parchemin';

export interface NotebookThemeDef {
  id: NotebookThemeId;
  title: string;
  cost: number;
  swatchBg: string;
  swatchAccent: string;
  description: string;
}

export const NOTEBOOK_THEMES: NotebookThemeDef[] = [
  {
    id: 'ivoire',
    title: 'Papier Ivoire',
    cost: 0,
    swatchBg: '#f6f4ef',
    swatchAccent: '#1e4d7b',
    description: 'Teinte papier d’atelier douce et équilibrée.',
  },
  {
    id: 'bleu_scribe',
    title: 'Bleu Scribe',
    cost: 60,
    swatchBg: '#edf2f6',
    swatchAccent: '#1d4c73',
    description: 'Fond brumeux bleu-gris apaisant pour une lecture claire.',
  },
  {
    id: 'vert_biblio',
    title: 'Vert Bibliothèque',
    cost: 85,
    swatchBg: '#edf3ee',
    swatchAccent: '#235e4a',
    description: 'Atmosphère sauge reposante inspirée des salles de lecture.',
  },
  {
    id: 'ambre_parchemin',
    title: 'Ambre Parchemin',
    cost: 110,
    swatchBg: '#f5efe2',
    swatchAccent: '#7f4c1c',
    description: 'Chaleur de carnet ancien pour les grands chroniqueurs.',
  },
];

export interface MiniQuestDef {
  id: string;
  title: string;
  goalLabel: string;
  rewardFeathers: number;
  rewardXp: number;
  target: number;
}

export const MINI_QUESTS: MiniQuestDef[] = [
  {
    id: 'mq_chrono_3',
    title: 'Maître du temps',
    goalLabel: 'Réussir 3 défis de chronologie',
    rewardFeathers: 40,
    rewardXp: 50,
    target: 3,
  },
  {
    id: 'mq_write_5',
    title: 'Plume agile',
    goalLabel: 'Rédiger 5 phrases guidées ou complexes',
    rewardFeathers: 45,
    rewardXp: 60,
    target: 5,
  },
  {
    id: 'mq_franco_3',
    title: 'Voyage francophone',
    goalLabel: 'Compléter 3 défis d’histoire francophone',
    rewardFeathers: 40,
    rewardXp: 55,
    target: 3,
  },
  {
    id: 'mq_eras_4',
    title: 'Grand curieux',
    goalLabel: 'Explorer 4 périodes différentes',
    rewardFeathers: 55,
    rewardXp: 70,
    target: 4,
  },
  {
    id: 'mq_perfect_2',
    title: 'Double excellence',
    goalLabel: 'Obtenir 90/100 ou plus sur 2 défis',
    rewardFeathers: 50,
    rewardXp: 65,
    target: 2,
  },
];
