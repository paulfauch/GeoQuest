# Fix Expo Go "Failed to download remote update" on Android

The app bundle builds correctly. This error is always a **phone-to-PC connection** issue.

## Method 1 — USB (most reliable on Android)

1. Enable **Developer options** on your phone → turn on **USB debugging**
2. Connect phone to PC with USB cable
3. In PowerShell:

```powershell
cd C:\Users\paulf\GeoQuest
adb devices
npm run start:usb
```

4. In Expo Go, scan the QR code OR enter manually: `exp://127.0.0.1:8081`

`adb reverse` forwards the phone's localhost to your PC's Metro port.

---

## Method 2 — Tunnel (Wi‑Fi / no USB)

```powershell
npm install
npm run start:tunnel
```

Wait until you see **Tunnel ready** and a URL like `exp://u.expo.dev/...`  
Scan that QR code (not an old `192.168.x.x` one).

---

## Method 3 — Android emulator on the same PC

No phone network needed:

```powershell
npm run android
```

Opens the app in an emulator if Android Studio is installed.

---

## Method 4 — Browser (verify the app works)

```powershell
npx expo start --web
```

If the app loads in Chrome, your code is fine — only phone linking is broken.

---

## Still failing?

1. Expo Go → App info → **Clear storage** (not just cache), reopen
2. Update Expo Go from Play Store
3. Windows Firewall → allow **Node.js** on Private + Public networks
4. Disable VPN on PC and phone
5. Try phone **mobile hotspot**: connect PC to phone's hotspot, then `npm run start:lan`
