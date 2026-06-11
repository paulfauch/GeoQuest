/** GeoQuest — atlas / cartography palette */
export const colors = {
  // Deep ocean backdrop
  background: '#071422',
  backgroundLight: '#0C3347',
  gradientStart: '#0A2540',
  gradientMid: '#0D4F6E',
  gradientEnd: '#0F766E',

  // Atlas parchment — seafoam map paper (teal-tinted, no pure white)
  surface: '#E2EBE9',
  surfaceSoft: '#D1DEDB',
  surfaceElevated: '#ECF3F1',
  surfaceDark: 'rgba(13, 76, 110, 0.14)',
  surfaceGlass: 'rgba(226, 235, 233, 0.12)',
  surfaceGlassBorder: 'rgba(226, 235, 233, 0.28)',
  surfaceTint: 'rgba(13, 76, 110, 0.10)',
  surfaceTintStrong: 'rgba(13, 76, 110, 0.16)',

  // Accents
  primary: '#0D9488',
  primaryDark: '#0F766E',
  primaryLight: '#2DD4BF',
  accent: '#C9A227',
  accentDark: '#A16207',

  success: '#16A34A',
  successDark: '#15803D',
  error: '#DC2626',
  errorDark: '#B91C1C',
  warning: '#D97706',
  warningDark: '#B45309',

  gold: '#C9A227',
  goldDark: '#A16207',

  // Text on gradient (light)
  text: '#F8FAFC',
  textMuted: 'rgba(248,250,252,0.72)',

  // Text on parchment (dark)
  textOnSurface: '#1A2B3C',
  textMutedOnSurface: '#5C6B7A',

  border: 'rgba(255,255,255,0.22)',
  borderOnSurface: '#B4C8C3',
  borderOnSurfaceStrong: '#96AAA5',

  white: '#FFFFFF',
  black: '#071422',

  // Quiz mode accents
  flag: '#2563EB',
  capital: '#7C3AED',
  outline: '#059669',
  map: '#D97706',

  // Map canvas
  mapOcean: '#BAE6FD',
  mapLand: '#D1DEDB',
  mapBorder: '#64748B',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const typography = {
  hero: { fontSize: 26, fontWeight: '900' as const, letterSpacing: -0.6 },
  title: { fontSize: 18, fontWeight: '800' as const, letterSpacing: -0.2 },
  subtitle: { fontSize: 13, fontWeight: '600' as const },
  label: {
    fontSize: 11,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
  },
  body: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
};

export const shadows = {
  card: {
    shadowColor: '#071422',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 6,
  },
  button: {
    shadowColor: '#071422',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 0,
    elevation: 5,
  },
  glow: {
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 4,
  },
};

export const gameCopy = {
  tagline: 'Explore the world, one quiz at a time!',
  pickRegion: 'Where do you want to play?',
  pickGame: 'Pick a game mode',
  playAgain: 'Play Again',
  changeMode: 'Back to Menu',
};
