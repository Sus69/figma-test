# Supervised dev server. Lives under Task Scheduler, not under any agent session.
# Loops forever: if next dev exits or the port is freed, it starts again.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $root 'dev-server.log'
$npm = 'C:\Program Files\nodejs\npm.cmd'
Set-Location $root

function Test-Up {
  try { $null = Invoke-WebRequest -Uri 'http://127.0.0.1:3000' -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop; return $true } catch { return $false }
}

while ($true) {
  $listening = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
  if (-not $listening) {
    "[serve] $(Get-Date -Format s) starting next dev" | Out-File -FilePath $log -Append -Encoding utf8
    & $npm run dev *>> $log
    "[serve] $(Get-Date -Format s) next dev exited with $LASTEXITCODE" | Out-File -FilePath $log -Append -Encoding utf8
  }
  Start-Sleep -Seconds 3
}