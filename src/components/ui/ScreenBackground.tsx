import { StyleSheet, View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/theme';

interface ScreenBackgroundProps extends ViewProps {
  children: React.ReactNode;
}

const GRID_LINES = [0.18, 0.36, 0.54, 0.72, 0.9];

export function ScreenBackground({ children, style, ...props }: ScreenBackgroundProps) {
  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[styles.gradient, style]}
      {...props}
    >
      {GRID_LINES.map((top) => (
        <View key={`lat-${top}`} style={[styles.gridLat, { top: `${top * 100}%` }]} />
      ))}
      {[0.15, 0.35, 0.55, 0.75].map((left) => (
        <View key={`lng-${left}`} style={[styles.gridLng, { left: `${left * 100}%` }]} />
      ))}
      <View style={styles.decorOrbTop} />
      <View style={styles.decorOrbBottom} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  gridLat: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(226, 235, 233, 0.07)',
  },
  gridLng: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(226, 235, 233, 0.05)',
  },
  decorOrbTop: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(45,212,191,0.08)',
  },
  decorOrbBottom: {
    position: 'absolute',
    bottom: 80,
    left: -70,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(201,162,39,0.07)',
  },
});
