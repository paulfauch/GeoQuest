import { StyleSheet, View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/theme';

interface ScreenBackgroundProps extends ViewProps {
  children: React.ReactNode;
}

export function ScreenBackground({ children, style, ...props }: ScreenBackgroundProps) {
  return (
    <View style={[styles.container, style]} {...props}>
      <LinearGradient
        colors={[
          colors.gradientStart,
          colors.gradientMid,
          colors.gradientHighlight,
          colors.gradientEnd,
        ]}
        locations={[0, 0.35, 0.65, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(255,255,255,0.22)', 'rgba(0,174,239,0.08)', 'transparent']}
        locations={[0, 0.4, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
        style={styles.sunburst}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sunburst: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.85,
  },
});
