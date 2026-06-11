# GeoQuest

A cross-platform geography mini-game built with **Expo** and **React Native**.

## Mini-games

- **Flag Quiz** — pick the correct flag from 4 options
- **Capital Quiz** — name the capital city
- **Outline Quiz** — identify a country by its shape
- **Map Pin** — tap the country on a world map

Each mode has **10 levels per region** (8–15 questions per level) plus an endless mode, with scoring, streak bonuses, and instant feedback.

## Getting started

**Requires Node.js 20.19 or higher** (Expo SDK 54). Check your version:

```bash
node --version
```

If you see v18.x or lower, upgrade Node from [nodejs.org](https://nodejs.org/) (LTS 22 recommended), then reinstall dependencies:

```bash
npm install
npx expo start -c
```

Scan the QR code with **Expo Go** on your phone, or press `a` for Android / `i` for iOS simulator.

## Region filter

Use the region chips on the home screen to limit questions to a continent or play worldwide.

## Project structure

```
app/           Expo Router screens
src/data/      Country dataset (245 countries)
src/engine/    Quiz generation, scoring, geo utilities
src/store/     Zustand game state
src/components/ Quiz UI and game modes
```

## Regenerate country data

```powershell
.\scripts\generate-countries.ps1
```

Data is sourced from [countries-states-cities-database](https://github.com/dr5hn/countries-states-cities-database).

## Before Google Play release

See [docs/RELEASE.md](docs/RELEASE.md) for the full checklist:

- Host [docs/privacy-policy.html](docs/privacy-policy.html) (GitHub Pages or your site)
- Run updated [supabase/schema.sql](supabase/schema.sql) (includes account deletion)
- Store listing copy: [docs/play-store/](docs/play-store/)
- Optional: `EXPO_PUBLIC_SENTRY_DSN` in `.env` for crash reporting

## Publier sur Play Store (build local)

Build a release AAB on your Windows machine without waiting in the EAS cloud queue.

> **Note:** `eas build --local` only supports Android on **macOS/Linux**. On Windows, GeoQuest uses `expo prebuild` + Gradle instead.

### One-time setup (Windows)

1. **Android Studio** with Android SDK Platform 35, Build-Tools, and NDK.
2. **Environment variables** (system or PowerShell profile):
   - `ANDROID_HOME` → typically `%LOCALAPPDATA%\Android\Sdk`
   - Add to `PATH`: `%ANDROID_HOME%\platform-tools` and `%ANDROID_HOME%\cmdline-tools\latest\bin`
3. **JDK 17** (bundled with Android Studio or installed separately).
4. **Release keystore** (required for Play Store uploads):
   - If you already built on EAS: download it with `eas credentials` (Android → production).
   - Otherwise create one and store it outside the repo:
     ```powershell
     keytool -genkeypair -v -storetype PKCS12 -keystore geoquest-release.keystore -alias geoquest -keyalg RSA -keysize 2048 -validity 10000
     ```
   - Never commit keystore files (see `.gitignore`).
5. **Signing config** — copy the example and edit:
   ```powershell
   Copy-Item android\keystore.properties.example android\keystore.properties
   ```
   Set `storeFile`, passwords, and alias. Paths in `storeFile` are relative to `android/app/`.
6. **`.env` file** with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` — values are embedded at build time.

### Build command

```powershell
npm run build:aab:local
```

This runs `expo prebuild` then `gradlew bundleRelease`. Output:

`android/app/build/outputs/bundle/release/app-release.aab`

To regenerate the native project from scratch:

```powershell
npm run build:aab:local -- -Clean
```

Cloud build (with EAS queue) remains available via `npm run build:aab`.

### Before each Play Store upload

1. Increment `android.versionCode` in `app.json` (required for every upload).
2. Update `version` in `app.json` when releasing a new user-facing version.
3. Confirm `.env` contains the correct production keys.
4. If Google OAuth is enabled: register the **release keystore SHA-1** in Google Cloud Console and Supabase (see `supabase/schema.sql`).
