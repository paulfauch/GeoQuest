@echo off
REM Forward Metro port from Android device to PC (USB debugging required)
adb reverse tcp:8081 tcp:8081
adb reverse tcp:8084 tcp:8084
adb reverse tcp:19000 tcp:19000
adb reverse tcp:19001 tcp:19001
echo.
echo adb reverse configured. Starting Expo on localhost...
echo In Expo Go use: exp://127.0.0.1:8081
echo.
npx expo start --localhost -c
