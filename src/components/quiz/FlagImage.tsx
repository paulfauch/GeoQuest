import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, radius } from '@/constants/theme';

interface FlagImageProps {
  uri: string;
  iso2: string;
  height?: number;
}

export function FlagImage({ uri, iso2, height = 80 }: FlagImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setRetryCount(0);
  }, [uri, iso2]);

  const sourceUri = retryCount > 0 ? `${uri}?retry=${retryCount}` : uri;

  const handleError = useCallback(() => {
    if (retryCount < 2) {
      setLoaded(false);
      setRetryCount((n) => n + 1);
      return;
    }
    setFailed(true);
  }, [retryCount]);

  return (
    <View style={[styles.wrapper, { height }]}>
      {!loaded && !failed && (
        <View style={styles.placeholder}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}
      {failed ? (
        <View style={styles.placeholder}>
          <View style={[styles.fallback, { backgroundColor: colors.borderOnSurface }]} />
        </View>
      ) : (
        <Image
          key={`${iso2}-${retryCount}`}
          source={{ uri: sourceUri }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={`${iso2}-${retryCount}`}
          transition={null}
          onLoad={() => setLoaded(true)}
          onError={handleError}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSoft,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    width: '60%',
    height: '60%',
    borderRadius: radius.sm,
  },
});
