# Play Store visual assets

Prepare these files before submitting to Google Play Console.

| Asset | Size | Notes |
|-------|------|-------|
| App icon | 512 × 512 PNG | Export from `assets/icon.png` |
| Feature graphic | 1024 × 500 PNG/JPG | Banner for store listing |
| Phone screenshots | Min. 2, recommended 4–8 | Capture from Android emulator or device |

## Suggested screenshots

1. Home screen — mode selection + progress
2. Flag Quiz — question in progress
3. Results screen — level complete
4. Profile — stats and language picker
5. Map Pin mode
6. Outline Quiz mode

## Capture tips

```powershell
# Run on emulator or device
npm run android

# Use Android Studio Device Manager → Screenshot
# Or: adb exec-out screencap -p > screenshot-home.png
```

Store listing copy: see [listing-fr.md](./listing-fr.md) and [listing-en.md](./listing-en.md).
