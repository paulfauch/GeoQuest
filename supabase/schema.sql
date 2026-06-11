-- Run in Supabase SQL editor to enable online profile sync for GeoQuest

create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_snapshots enable row level security;

create policy "Users can read own snapshot"
  on public.user_snapshots
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own snapshot"
  on public.user_snapshots
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own snapshot"
  on public.user_snapshots
  for update
  using (auth.uid() = user_id);

-- Enable Email OTP in Supabase Dashboard:
-- Authentication → Providers → Email → enable Email OTP
--
-- Google Sign-In (Android / Google Play accounts):
-- Project ref: vjkinojnybecqwsdvgnt
--
-- A) Supabase (obligatoire — sinon erreur "unsupported provider")
--    1. Authentication → Providers → Google
--    2. Activer le toggle "Enable Sign in with Google"
--    3. Coller Client ID + Client Secret (client Web Google Cloud, voir B)
--    4. Save
--
-- B) Google Cloud Console (https://console.cloud.google.com)
--    1. APIs & Services → OAuth consent screen → configure (External OK)
--    2. Credentials → Create OAuth client ID → Web application
--       Authorized redirect URI:
--       https://vjkinojnybecqwsdvgnt.supabase.co/auth/v1/callback
--    3. (Recommandé Android) Create OAuth client ID → Android
--       Package: com.paulfauch.geoquest
--       SHA-1: clé debug (keytool -list -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android)
--
-- C) Supabase → Authentication → URL Configuration → Redirect URLs:
--    geoquest://auth/callback
--    exp://127.0.0.1:8081/--/auth/callback
