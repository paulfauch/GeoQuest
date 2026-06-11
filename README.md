# GeoQuest

A cross-platform geography mini-game built with **Expo** and **React Native**.

## Mini-games

- **Flag Quiz** — pick the correct flag from 4 options
- **Capital Quiz** — name the capital city
- **Outline Quiz** — identify a country by its shape
- **Map Pin** — tap the country on a world map

Each mode runs 10 rounds with scoring, streak bonuses, and instant feedback.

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
