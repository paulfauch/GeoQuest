# Build Android App Bundle (.aab) for Google Play
# Bypasses EAS Git check if Git is missing from PATH

$gitBin = "C:\Program Files\Git\bin"
if (Test-Path $gitBin) {
  $env:Path = "$gitBin;$env:Path"
}

$env:EAS_NO_VCS = "1"

Set-Location $PSScriptRoot\..

Write-Host "Building Android App Bundle (production)..." -ForegroundColor Cyan
eas build --platform android --profile production @args
