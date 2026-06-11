import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { createSessionFromOAuthUrl, signInWithGoogleOAuth } from '@/lib/googleAuth';
import { syncCloudProfile } from '@/services/cloudSync';
import { clearAllLocalData } from '@/services/localData';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface AuthState {
  session: Session | null;
  user: User | null;
  hydrated: boolean;
  otpEmail: string | null;
  otpSent: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  hydrate: () => Promise<void>;
  sendEmailOtp: (email: string) => Promise<string | null>;
  verifyEmailOtp: (email: string, token: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  handleOAuthCallback: (url: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<string | null>;
  syncNow: () => Promise<string | null>;
  clearOtpFlow: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  hydrated: false,
  otpEmail: null,
  otpSent: false,
  syncStatus: 'idle',
  syncError: null,
  lastSyncedAt: null,

  hydrate: async () => {
    const supabase = getSupabase();
    if (!supabase) {
      set({ hydrated: true });
      return;
    }

    const { data } = await supabase.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user ?? null,
      hydrated: true,
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({
        session,
        user: session?.user ?? null,
      });
    });

    if (data.session?.user) {
      get()
        .syncNow()
        .catch(() => undefined);
    }
  },

  sendEmailOtp: async (email) => {
    const supabase = getSupabase();
    if (!supabase) return 'auth.notConfigured';

    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes('@')) return 'auth.invalidEmail';

    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { shouldCreateUser: true },
    });

    if (error) return error.message;

    set({ otpEmail: trimmed, otpSent: true });
    return null;
  },

  verifyEmailOtp: async (email, token) => {
    const supabase = getSupabase();
    if (!supabase) return 'auth.notConfigured';

    const trimmed = email.trim().toLowerCase();
    const code = token.trim();
    if (code.length < 6) return 'auth.invalidCode';

    const { data, error } = await supabase.auth.verifyOtp({
      email: trimmed,
      token: code,
      type: 'email',
    });

    if (error) return error.message;

    set({
      session: data.session,
      user: data.user,
      otpEmail: null,
      otpSent: false,
    });

    if (data.user) {
      const syncError = await get().syncNow();
      if (syncError) return syncError;
    }

    return null;
  },

  signInWithGoogle: async () => {
    const error = await signInWithGoogleOAuth();
    if (error) return error;

    const supabase = getSupabase();
    const { data } = await supabase!.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user ?? null,
      otpEmail: null,
      otpSent: false,
    });

    if (data.session?.user) {
      return get().syncNow();
    }

    return null;
  },

  handleOAuthCallback: async (url: string) => {
    const error = await createSessionFromOAuthUrl(url);
    if (error) return error;

    const supabase = getSupabase();
    const { data } = await supabase!.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user ?? null,
      otpEmail: null,
      otpSent: false,
    });

    if (data.session?.user) {
      return get().syncNow();
    }

    return null;
  },

  signOut: async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    set({
      session: null,
      user: null,
      otpEmail: null,
      otpSent: false,
      syncStatus: 'idle',
      syncError: null,
      lastSyncedAt: null,
    });
  },

  deleteAccount: async () => {
    const supabase = getSupabase();
    if (!supabase) return 'auth.notConfigured';

    const userId = get().user?.id;
    if (!userId) return 'auth.notConfigured';

    const { error: rpcError } = await supabase.rpc('delete_own_account');
    if (rpcError) return rpcError.message;

    await supabase.auth.signOut();
    await clearAllLocalData();

    set({
      session: null,
      user: null,
      otpEmail: null,
      otpSent: false,
      syncStatus: 'idle',
      syncError: null,
      lastSyncedAt: null,
    });

    return null;
  },

  syncNow: async () => {
    const userId = get().user?.id;
    if (!userId || !isSupabaseConfigured()) return 'auth.notConfigured';

    set({ syncStatus: 'syncing', syncError: null });
    try {
      const merged = await syncCloudProfile(userId);
      set({
        syncStatus: 'synced',
        syncError: null,
        lastSyncedAt: merged.updated_at,
      });
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'auth.syncFailed';
      set({ syncStatus: 'error', syncError: message });
      return message;
    }
  },

  clearOtpFlow: () => set({ otpEmail: null, otpSent: false }),
}));

export function useIsOnlineProfileAvailable(): boolean {
  return isSupabaseConfigured();
}
