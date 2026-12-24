$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$revision = (git rev-parse HEAD).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve Git revision' }
if (git status --porcelain -- frontend backend) { throw 'Commit the frontend CSS correction before testing. Backend and frontend must be clean.' }
$evidence = 'evidence/test-evidence/closure79/local-final-validation.txt'
$log = [System.Collections.Generic.List[string]]::new()
function Record([string]$message) { $log.Add($message); Write-Host $message }
function Check([bool]$passed, [string]$message) { if (-not $passed) { throw "FAIL: $message" }; Record "PASS: $message" }
Record "Test date: $(Get-Date -Format o)"
Record "Tested application commit: $revision"
try {
  $url = 'http://127.0.0.1:8000'
  $health = Invoke-RestMethod "$url/health"
  Check ($health.status -eq 'ok') 'Backend health'
  foreach ($city in @('austin','denver','miami')) {
    $market = Invoke-RestMethod "$url/api/markets/$city"
    Check ($market.series.Count -gt 0) "$city market has observations"
    Record "$city provenance=$($market.source); simulated=$($market.simulated); count=$($market.series.Count); first=$($market.series[0].month); last=$($market.series[-1].month)"
    if ($city -eq 'austin') { Check (-not $market.simulated) 'Austin local Zillow/FRED benchmarks available' }
  }
  $baselines = @{austin=@(18000,13000,3400);denver=@(18240,13440,2940);miami=@(25392,17192,1642)}
  foreach ($city in @('austin','denver','miami')) {
    $r=Invoke-RestMethod "$url/api/scenarios/$city" -Method Post -Body '{}' -ContentType 'application/json'
    $v=$baselines[$city]
    Check ($r.base.effective_rent -eq $v[0] -and $r.base.noi -eq $v[1] -and $r.base.distributable -eq $v[2]) "$city baseline $($v -join '/')"
  }
  foreach ($occ in @(20,70)) {
    $r=Invoke-RestMethod "$url/api/scenarios/austin" -Method Post -Body (@{occupancy=$occ} | ConvertTo-Json -Compress) -ContentType "application/json"
    $gap=if ($occ -eq 20) {10600} else {600}
    Check ($r.scenario.shortfall -eq $gap -and $r.scenario.distributable -eq 0) "Austin occupancy $occ percent: shortfall $gap"
  }
  Push-Location backend
  try {
    $tests = cmd.exe /d /c 'python -m unittest test_api -v 2>&1'
    $rc=$LASTEXITCODE
    $tests | ForEach-Object { Record "$_" }
    Check ($rc -eq 0 -and ($tests -join ' ') -match 'Ran 7 tests') 'Seven backend unit tests'
  } finally { Pop-Location }
  Push-Location frontend
  try {
    $build = cmd.exe /d /c 'npm.cmd run build 2>&1'
    $rc=$LASTEXITCODE
    $build | ForEach-Object { Record "$_" }
    Check ($rc -eq 0) 'Frontend production build'
  } finally { Pop-Location }
  $answer = Read-Host 'Did you personally confirm the corrected map attribution, city switching, presets, annualized, historical filters and month, mobile, keyboard and no critical console errors? Type YES only if all passed'
  if ($answer -cne 'YES') { throw 'Local browser confirmation still pending' }
  Record 'Developer confirmed listed browser checks passed on this revision.'
  foreach ($doc in @('docs/VAR_REPORT.md','docs/UAT_CHECKLIST.md')) {
    $content=[IO.File]::ReadAllText((Resolve-Path $doc).Path)
    $content=$content.Replace('PENDING_LOCAL_SHA',$revision).Replace('PENDING_LOCAL_CONFIRMATION','PASS')
    [IO.File]::WriteAllText((Resolve-Path $doc).Path,$content,[Text.UTF8Encoding]::new($false))
  }
  Record 'VAR PASS; UAT PASS for core scope. Reviewer approval pending.'
} finally {
  [IO.File]::WriteAllLines((Join-Path (Get-Location) $evidence),$log,[Text.UTF8Encoding]::new($false))
}
