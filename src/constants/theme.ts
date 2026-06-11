/** GeoQuest — cartoon GeoGuessr-inspired palette */
export const colors = {
  background: '#0F2E2A',
  backgroundLight: '#1B4332',
  gradientStart: '#0D2818',
  gradientMid: '#1B4332',
  gradientEnd: '#2D6A4F',

  surface: '#FFF9EB',
  surfaceSoft: '#FFF3D6',
  surfaceElevated: '#FFFCF5',
  surfaceDark: 'rgba(13, 40, 24, 0.12)',
  surfaceGlass: 'rgba(255, 249, 235, 0.14)',
  surfaceGlassBorder: 'rgba(255, 249, 235, 0.32)',
  surfaceTint: 'rgba(27, 67, 50, 0.08)',
  surfaceTintStrong: 'rgba(27, 67, 50, 0.14)',

  primary: '#FFB703',
  primaryDark: '#E09F00',
  primaryLight: '#FFD166',
  accent: '#FB8500',
  accentDark: '#C76A00',

  accentBlue: '#4361EE',
  accentBlueDark: '#3451B2',
  accentBlueLight: 'rgba(67, 97, 238, 0.22)',

  success: '#52B788',
  successDark: '#2D6A4F',
  error: '#E63946',
  errorDark: '#B91C1C',
  warning: '#F4A261',
  warningDark: '#E76F51',

  gold: '#FFB703',
  goldDark: '#E09F00',

  text: '#FFFCF5',
  textSecondary: 'rgba(255,252,245,0.90)',
  textMuted: 'rgba(255,252,245,0.68)',
  textHint: 'rgba(255,252,245,0.55)',

  textOnSurface: '#1B4332',
  textMutedOnSurface: '#52796F',

  border: 'rgba(255,252,245,0.25)',
  borderOnSurface: '#B7C9A8',
  borderOnSurfaceStrong: '#95A888',
  strokeDark: '#1B4332',

  white: '#FFFFFF',
  black: '#0D2818',

  flag: '#4361EE',
  capital: '#9B5DE5',
  outline: '#06D6A0',
  map: '#FB8500',

  mapOcean: '#90E0EF',
  mapLand: '#B7E4C7',
  mapBorder: '#52796F',

  cloud: 'rgba(255,252,245,0.10)',
  sun: 'rgba(255,183,3,0.12)',

  /** Home panels — solid, no transparency */
  panel: '#132A24',
  panelBorder: '#2A4D44',
  panelItem: '#1A3832',
  panelItemActive: '#1E3050',
  panelItemBorder: '#2A4D44',
  panelDivider: '#243D36',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  full: 999,
};

export const stroke = {
  thin: 2,
  medium: 3,
  thick: 4,
  buttonDepth: 5,
};

export const typography = {
  hero: { fontSize: 28, fontWeight: '900' as const, letterSpacing: -0.8 },
  title: { fontSize: 18, fontWeight: '800' as const, letterSpacing: -0.2 },
  subtitle: { fontSize: 13, fontWeight: '600' as const },
  label: {
    fontSize: 11,
    fontWeight: '800' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  body: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
};

export const shadows = {
  card: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  button: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 4,
  },
  glow: {
    shadowColor: colors.accentBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 3,
  },
};

export const gameCopy = {
  tagline: 'Explore the world, one quiz at a time!',
  pickRegion: 'Where do you want to play?',
  pickGame: 'Pick a game mode',
  playAgain: 'Play Again',
  changeMode: 'Back to Menu',
};
