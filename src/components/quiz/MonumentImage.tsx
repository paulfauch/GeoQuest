import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/constants/theme';
import { monumentDisplayUrl } from '@/utils/monumentImageUrl';

interface MonumentImageProps {
  uri: string;
  monumentId: string;
  height?: number;
}

export function MonumentImage({ uri, monumentId, height = 140 }: MonumentImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [useOriginalUri, setUseOriginalUri] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const optimizedUri = monumentDisplayUrl(uri);
  const baseUri = useOriginalUri ? uri : optimizedUri;
  const sourceUri =
    retryCount > 0 ? `${baseUri}${baseUri.includes('?') ? '&' : '?'}retry=${retryCount}` : baseUri;

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setUseOriginalUri(false);
    setRetryCount(0);
  }, [uri, monumentId]);

  const handleError = useCallback(() => {
    if (!useOriginalUri) {
      setUseOriginalUri(true);
      setLoaded(false);
      setRetryCount(0);
      return;
    }
    if (retryCount < 2) {
      setLoaded(false);
      setRetryCount((n) => n + 1);
      return;
    }
    setFailed(true);
  }, [retryCount, useOriginalUri]);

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
          key={`${monumentId}-${useOriginalUri}-${retryCount}`}
          source={{ uri: sourceUri }}
          style={styles.image}
          contentFit="contain"
          cachePolicy="memory-disk"
          recyclingKey={`${monumentId}-${useOriginalUri}-${retryCount}`}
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
