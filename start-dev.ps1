# Detached dev server: survives this agent session, the terminal, and app restarts.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $root 'dev-server.log'
$cmd = 'C:\Windows\System32\cmd.exe'

# free port 3000 if an old instance is still listening
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
    if ($_) { try { Stop-Process -Id $_ -Force -ErrorAction Stop; Write-Host "[dev] stopped old pid $_" } catch {} }
  }

Start-Process -FilePath $cmd -ArgumentList '/c', "npm run dev >> `"$log`" 2>&1" -WorkingDirectory $root -WindowStyle Hidden | Out-Null
Write-Host "[dev] launched, logging to $log"