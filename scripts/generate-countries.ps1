$sourceUrl = "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries.json"
$outPath = Join-Path $PSScriptRoot "..\src\data\countries.json"

Write-Host "Downloading country data..."
$raw = Invoke-RestMethod -Uri $sourceUrl

$countries = $raw |
  Where-Object { $_.region -and $_.capital -and $_.iso2 } |
  ForEach-Object {
    [PSCustomObject]@{
      iso2      = $_.iso2
      name      = $_.name
      capital   = $_.capital
      lat       = [double]$_.latitude
      lng       = [double]$_.longitude
      region    = $_.region
      areaKm2   = [double]$_.area_sq_km
      flagUrl   = "https://flagcdn.com/w160/$($_.iso2.ToLower()).png"
      outlineUrl = "https://raw.githubusercontent.com/djaiss/mapsicon/master/all/$($_.iso2.ToLower())/$($_.iso2.ToLower()).png"
    }
  }

$countries | ConvertTo-Json -Depth 5 | Set-Content $outPath -Encoding UTF8
Write-Host "Wrote $($countries.Count) countries to $outPath"
