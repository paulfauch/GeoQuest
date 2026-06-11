# GeoQuest — Release checklist (Android / Google Play)

## 1. Environment

Copy `.env.example` to `.env` with **production** Supabase keys:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_SENTRY_DSN=https://...@sentry.io/...   # optional
```

Run SQL migrations in Supabase SQL Editor:

- `supabase/schema.sql` (includes account deletion function)

## 2. Release keystore

```powershell
Copy-Item android\keystore.properties.example android\keystore.properties
# Edit storeFile, passwords, alias
```

If creating a new keystore:

```powershell
keytool -genkeypair -v -storetype PKCS12 -keystore geoquest-release.keystore -alias geoquest -keyalg RSA -keysize 2048 -validity 10000
```

**Never commit** keystore files or passwords.

## 3. Google OAuth SHA-1 (production)

Register the **release** keystore SHA-1 in Google Cloud Console (Android OAuth client):

```powershell
keytool -list -v -keystore path\to\geoquest-release.keystore -alias geoquest
```

Package name: `com.paulfauch.geoquest`

Also add debug SHA-1 for local testing:

```powershell
keytool -list -v -keystore $env:USERPROFILE\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

## 4. Privacy policy URL

Host `docs/privacy-policy.html` (GitHub Pages example):

1. Enable GitHub Pages on repo → `/docs` folder
2. URL: `https://YOUR-USERNAME.github.io/GeoQuest/docs/privacy-policy.html`
3. Update `app.json` → `extra.privacyPolicyUrl` if different from default

## 5. Build AAB

Local (Windows):

```powershell
npm run build:aab:local
```

EAS cloud:

```powershell
npm run build:aab
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 6. Version bump

Before each release, update [app.json](../app.json):

```json
"version": "1.0.1",
"android": { "versionCode": 2 }
```

`versionCode` must increase for every Play Store upload.

## 7. Submit

Upload AAB in [Google Play Console](https://play.google.com/console).

Or with EAS (after configuring service account in `eas.json`):

```powershell
eas submit --platform android --profile production
```

Fill Data Safety using [play-store-data-safety.md](./play-store-data-safety.md).

Store listing: [play-store/listing-fr.md](./play-store/listing-fr.md).
