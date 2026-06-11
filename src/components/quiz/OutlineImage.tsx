import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/constants/theme';
import { outlineUrlFor } from '@/utils/outlineUrl';

interface OutlineImageProps {
  iso2: string;
  height?: number;
  rotation?: number;
}

export function OutlineImage({ iso2, height = 140, rotation = 0 }: OutlineImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const uri = outlineUrlFor(iso2);
  const sourceUri = retryCount > 0 ? `${uri}?retry=${retryCount}` : uri;

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setRetryCount(0);
  }, [iso2]);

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
          <View style={styles.fallback} />
        </View>
      ) : (
        <Image
          key={`${iso2}-${retryCount}`}
          source={{ uri: sourceUri }}
          style={[styles.image, { transform: [{ rotate: `${rotation}deg` }] }]}
          contentFit="contain"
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
    alignItems: 'center',
    justifyContent: 'center',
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
    width: '50%',
    height: '50%',
    borderRadius: 8,
    backgroundColor: colors.borderOnSurface,
  },
});
