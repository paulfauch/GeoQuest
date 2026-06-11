# Build Android App Bundle (.aab) locally on Windows (no EAS cloud queue)
# EAS --local is macOS/Linux only; this uses expo prebuild + Gradle instead.

param(
  [switch]$Clean
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path "$PSScriptRoot\..").Path
Set-Location $root

if (-not $env:ANDROID_HOME -and (Test-Path "$env:LOCALAPPDATA\Android\Sdk")) {
  $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
}

if (-not $env:ANDROID_HOME) {
  Write-Error "ANDROID_HOME is not set. Install Android Studio and set ANDROID_HOME to your Android SDK path."
}

$keystoreProps = Join-Path $root "android\keystore.properties"
if (-not (Test-Path $keystoreProps)) {
  Write-Error @"
Release signing is not configured.
Copy android\keystore.properties.example to android\keystore.properties and set your keystore values.
"@
}

if (-not (Test-Path (Join-Path $root ".env"))) {
  Write-Warning ".env is missing — EXPO_PUBLIC_* variables will not be embedded in the release bundle."
}

$prebuildArgs = @("--platform", "android", "--no-install")
if ($Clean) {
  $prebuildArgs += "--clean"
}

Write-Host "Generating native Android project (expo prebuild)..." -ForegroundColor Cyan
npx expo prebuild @prebuildArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Building release App Bundle (Gradle bundleRelease)..." -ForegroundColor Cyan
Set-Location (Join-Path $root "android")
.\gradlew.bat bundleRelease
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$aab = Join-Path $root "android\app\build\outputs\bundle\release\app-release.aab"
Write-Host ""
Write-Host "Done. AAB output:" -ForegroundColor Green
Write-Host $aab
