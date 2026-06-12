/** GeoQuest — vibrant blue/cyan travel-game palette */
export const colors = {
  background: '#0A1E4A',
  backgroundLight: '#0066CC',
  gradientStart: '#003399',
  gradientMid: '#0066CC',
  gradientHighlight: '#0099DD',
  gradientEnd: '#00AEEF',

  surface: '#FFFFFF',
  surfaceSoft: '#F0F8FF',
  surfaceElevated: '#FFFFFF',
  surfaceDark: 'rgba(0, 51, 153, 0.12)',
  surfaceGlass: 'rgba(255, 255, 255, 0.14)',
  surfaceGlassBorder: 'rgba(255, 255, 255, 0.32)',
  surfaceTint: 'rgba(0, 102, 204, 0.08)',
  surfaceTintStrong: 'rgba(0, 102, 204, 0.14)',

  primary: '#00AEEF',
  primaryDark: '#003399',
  primaryLight: '#66D4FF',
  accent: '#A2D026',
  accentDark: '#39B54A',

  accentBlue: '#00AEEF',
  accentBlueDark: '#003399',
  accentBlueLight: 'rgba(0, 174, 239, 0.22)',

  success: '#39B54A',
  successDark: '#2D8A3E',
  successLight: '#D8F5DC',
  error: '#E63946',
  errorDark: '#B91C1C',
  errorLight: '#FFE5E5',
  warning: '#E6B325',
  warningDark: '#C69C6D',
  warningSurface: 'rgba(230, 179, 37, 0.15)',
  warningBorder: 'rgba(230, 179, 37, 0.4)',

  gold: '#E6B325',
  goldDark: '#C69C6D',

  text: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.90)',
  textMuted: 'rgba(255,255,255,0.68)',
  textHint: 'rgba(255,255,255,0.55)',

  textOnSurface: '#102B5C',
  textMutedOnSurface: '#4A6FA5',

  border: 'rgba(255,255,255,0.25)',
  borderOnSurface: '#B8D4F0',
  borderOnSurfaceStrong: '#8BB8E8',
  strokeDark: '#003399',

  white: '#FFFFFF',
  black: '#001A4D',
  overlayScrim: 'rgba(0, 26, 77, 0.66)',

  flag: '#4361EE',
  capital: '#9B5DE5',
  capitalDark: '#7B2CBF',
  outline: '#A2D026',
  map: '#E6B325',
  monument: '#FF7043',
  monumentDark: '#E64A19',

  mapOcean: '#4A90B8',
  mapOceanLight: '#6BB5D8',
  mapLand: '#C8D4B8',
  mapLandDimmed: '#7A8A72',
  mapBorder: '#4A5E6E',
  mapCoast: '#5A6E5A',
  mapCorrect: '#39B54A',
  mapCorrectStroke: '#FFFFFF',
  mapWrong: '#FF5A5F',
  mapWrongStroke: '#8B1A1A',
  mapReveal: '#00AEEF',
  mapRevealStroke: '#003399',

  cloud: 'rgba(255,255,255,0.12)',
  sun: 'rgba(255,255,255,0.18)',

  /** Home panels — solid, no transparency */
  panel: '#0A1E4A',
  panelBorder: '#1E3A7A',
  panelItem: '#102B5C',
  panelItemActive: '#1A4080',
  panelItemBorder: '#1E3A7A',
  panelDivider: '#153060',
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
