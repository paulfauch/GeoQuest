import { useEffect, useState } from 'react';
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

export function useNetworkStatus(): { isOnline: boolean; isChecked: boolean } {
  const [state, setState] = useState<{ isOnline: boolean; isChecked: boolean }>({
    isOnline: true,
    isChecked: false,
  });

  useEffect(() => {
    let mounted = true;

    const update = (next: NetInfoState) => {
      if (!mounted) return;
      const online = next.isConnected === true && next.isInternetReachable !== false;
      setState({ isOnline: online, isChecked: true });
    };

    NetInfo.fetch().then(update);
    const unsubscribe = NetInfo.addEventListener(update);

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return state;
}
