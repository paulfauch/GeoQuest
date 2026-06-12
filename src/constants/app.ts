import Constants from 'expo-constants';

/** Host this file via GitHub Pages or your website before Play Store submission. */
export const PRIVACY_POLICY_URL =
  (Constants.expoConfig?.extra?.privacyPolicyUrl as string | undefined) ??
  'https://paulfauch.github.io/GeoQuest/docs/privacy-policy.html';

export const SUPPORT_EMAIL =
  (Constants.expoConfig?.extra?.supportEmail as string | undefined) ?? 'midhal59@gmail.com';

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

/** Modes that load images from external CDNs (flagcdn.com, GitHub mapsicon). */
export const NETWORK_REQUIRED_MODES = ['flag', 'outline', 'monument'] as const;

export function modeRequiresNetwork(mode: string): boolean {
  return (NETWORK_REQUIRED_MODES as readonly string[]).includes(mode);
}
