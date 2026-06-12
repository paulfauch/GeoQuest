export type Region = 'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania';

import type { Monument } from './monument';

export type GameMode = 'flag' | 'capital' | 'outline' | 'map' | 'monument';

export interface Country {
  iso2: string;
  name: string;
  capital: string;
  lat: number;
  lng: number;
  region: Region;
  areaKm2: number;
  flagUrl: string;
  outlineUrl: string;
}

export interface Question {
  target: Country;
  options: Country[];
  correctIndex: number;
  prompt: string;
  reversePrompt?: boolean;
  outlineRotation?: number;
  monument?: Monument;
  showMonumentName?: boolean;
}

export type RegionFilter = Region | 'World';

export const REGIONS: RegionFilter[] = [
  'World',
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
];

export const GAME_MODES: { mode: GameMode; title: string; description: string; color: string; emoji: string }[] = [
  {
    mode: 'flag',
    title: 'Flag Quiz',
    description: 'Match flags to countries',
    color: '#4361EE',
    emoji: '🏳️',
  },
  {
    mode: 'capital',
    title: 'Capital Quiz',
    description: 'Guess the capital city',
    color: '#9B5DE5',
    emoji: '🏛️',
  },
  {
    mode: 'outline',
    title: 'Outline Quiz',
    description: 'Spot the country shape',
    color: '#A2D026',
    emoji: '🗺️',
  },
  {
    mode: 'map',
    title: 'Map Pin',
    description: 'Pin it on the world map',
    color: '#E6B325',
    emoji: '📍',
  },
  {
    mode: 'monument',
    title: 'Monument Quiz',
    description: 'Guess the country of famous landmarks',
    color: '#FF7043',
    emoji: '🏯',
  },
];

export const TOTAL_ROUNDS = 10;
