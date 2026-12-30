param([Parameter(Mandatory)][string]$Installer)
$ErrorActionPreference = 'Stop'

$setup = Start-Process -FilePath (Resolve-Path $Installer) -ArgumentList '/S' -PassThru
if (-not $setup.WaitForExit(180000)) { throw 'The installer did not finish in 3 minutes' }
if ($setup.ExitCode -ne 0) { throw "The installer ended with code $($setup.ExitCode)" }

$exe = Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'LumaSync.exe' | Select-Object -First 1
if (-not $exe) { throw 'LumaSync.exe was not installed' }
$desktop = [Environment]::GetFolderPath('Desktop')
if (-not (Test-Path "$desktop\LumaSync.lnk")) { throw 'There is no desktop icon' }

$app = Start-Process -FilePath $exe.FullName -PassThru
try {
  $page = $null
  foreach ($i in 1..40) {
    Start-Sleep -Milliseconds 1000
    if ($app.HasExited) { throw "LumaSync closed with code $($app.ExitCode)" }
    try { $page = Invoke-WebRequest 'http://localhost:8080/' -UseBasicParsing -TimeoutSec 3; break } catch { }
  }
  if (-not $page) { throw 'LumaSync did not answer in 40 seconds' }
  if ($page.Content -notmatch '<title>LumaSync</title>') { throw 'The page is not LumaSync' }
  $worker = Get-CimInstance Win32_Process -Filter "Name = 'LumaSync.exe'" | Where-Object { $_.CommandLine -match 'worker\.cjs' }
  if (-not $worker) { throw 'The DMX output process is not running' }
  Write-Host 'Installed, opened, page and DMX output process are running.'
} finally {
  Get-Process -Name 'LumaSync' -ErrorAction SilentlyContinue | Stop-Process -Force
}
