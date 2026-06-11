import * as WebBrowser from 'expo-web-browser';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import { makeRedirectUri } from 'expo-auth-session';
import { getSupabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('unsupported provider')) return 'auth.googleNotEnabled';
  if (lower.includes('provider is not enabled')) return 'auth.googleNotEnabled';
  return message;
}

export function getAuthRedirectUri(): string {
  return makeRedirectUri({
    scheme: 'geoquest',
    path: 'auth/callback',
  });
}

export async function createSessionFromOAuthUrl(url: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return 'auth.notConfigured';

  const { params, errorCode } = QueryParams.getQueryParams(url);
  if (errorCode) return mapAuthError(errorCode);

  const accessToken = params.access_token;
  const refreshToken = params.refresh_token;
  const errorDescription = params.error_description ?? params.error;

  if (errorDescription) return mapAuthError(String(errorDescription));

  if (!accessToken) {
    return 'auth.googleFailed';
  }

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken ?? '',
  });

  if (error) return mapAuthError(error.message);
  return null;
}

export async function signInWithGoogleOAuth(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return 'auth.notConfigured';

  const redirectTo = getAuthRedirectUri();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) return mapAuthError(error.message);
  if (!data.url) return 'auth.googleFailed';

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type === 'success') {
    return createSessionFromOAuthUrl(result.url);
  }
  if (result.type === 'cancel' || result.type === 'dismiss') {
    return 'auth.googleCancelled';
  }

  return 'auth.googleFailed';
}
