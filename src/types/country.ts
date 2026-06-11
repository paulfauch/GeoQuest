export type Region = 'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania';

export type GameMode = 'flag' | 'capital' | 'outline' | 'map';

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
    color: '#3B82F6',
    emoji: '🏳️',
  },
  {
    mode: 'capital',
    title: 'Capital Quiz',
    description: 'Guess the capital city',
    color: '#8B5CF6',
    emoji: '🏛️',
  },
  {
    mode: 'outline',
    title: 'Outline Quiz',
    description: 'Spot the country shape',
    color: '#10B981',
    emoji: '🗺️',
  },
  {
    mode: 'map',
    title: 'Map Pin',
    description: 'Pin it on the world map',
    color: '#F59E0B',
    emoji: '📍',
  },
];

export const TOTAL_ROUNDS = 10;
