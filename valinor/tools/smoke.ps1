# Runs tools/smoke.html in headless Edge and prints its results: every Valinor level loaded and played
# for a few seconds, with any JavaScript error. No installs needed.
#
#   powershell -ExecutionPolicy Bypass -File valinor\tools\smoke.ps1                 (every level)
#   powershell -ExecutionPolicy Bypass -File valinor\tools\smoke.ps1 -Only 0,3,12    (just those)
#   ... -Sim 5 -Timeout 90 -Out valinor\tools\smoke-baseline.txt
#
# It starts its own private copy of serve.ps1 (on -Port, or the next free port up), so a serve.cmd you
# already have open is left alone. A full run takes about half an hour: each level loads the whole game.
#
# serve.ps1 answers one request at a time and now and then hangs on a half-closed connection; after
# 15,000 requests that's likely. So if nothing happens for -Stall seconds, the run restarts Edge and the
# server and carries on: the level it was on gets one more try, then counts as STALL.

param(
  [int]$Port = 8400,
  [string]$Only = '',
  [int]$Sim = 3,
  [int]$Timeout = 90,
  [int]$Stall = 180,
  [string]$Out = ''
)

$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found.' }
$work = Join-Path $env:TEMP ('valinor-smoke-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory $work | Out-Null

function Test-Port($p) { try { $c = New-Object Net.Sockets.TcpClient; $c.Connect('localhost', $p); $c.Close(); $true } catch { $false } }
function Test-Server($p) { try { (Invoke-WebRequest "http://localhost:$p/valinor/tools/smoke.html" -UseBasicParsing -TimeoutSec 5).StatusCode -eq 200 } catch { $false } }
function Stop-Run {
  Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*$work*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  if ($script:server) { Stop-Process -Id $script:server.Id -Force -ErrorAction SilentlyContinue; $script:server = $null }
}
function Start-Run([int[]]$levels, [int]$n) {
  while (Test-Port $script:Port) { $script:Port++ }
  # (the work folder is in the command line, so Stop-Run finds this server too)
  $script:server = Start-Process powershell -ArgumentList @('-ExecutionPolicy', 'Bypass', '-File', "`"$root\serve.ps1`"", '-Port', $script:Port, '-NoBrowser', '-Open', "`"$work`"") -WindowStyle Hidden -PassThru
  $t = Get-Date
  while (-not (Test-Server $script:Port)) { if (((Get-Date) - $t).TotalSeconds -gt 30) { throw "The server didn't start on port $($script:Port)." }; Start-Sleep -Milliseconds 500 }
  $url = "http://localhost:$($script:Port)/valinor/tools/smoke.html?auto=1&sim=$Sim&timeout=$Timeout" + $(if ($levels) { '&only=' + ($levels -join ',') } else { '' })
  $log = Join-Path $work "edge$n.log"
  # (real time, not --virtual-time-budget: virtual time stops while a download is pending, so one stuck download froze everything, timeouts included)
  Start-Process $edge -ArgumentList @('--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--window-size=1200,900',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',   # (or a headless page's timers slow to a crawl and the timeouts don't fire)
    "--user-data-dir=`"$work\profile$n`"", '--enable-logging', "--log-file=`"$log`"", '--v=0', "`"$url`"") -WindowStyle Hidden | Out-Null
  $log
}
function Read-Smoke($log) {
  @(if (Test-Path $log) { Get-Content $log -Encoding UTF8 -ErrorAction SilentlyContinue | Select-String -CaseSensitive -SimpleMatch '"SMOKE' | ForEach-Object { if ($_.Line -cmatch '\] "(SMOKE.*)", source: ') { $Matches[1] } } })
}

$server = $null; $rows = @{}; $names = @(); $total = 0; $tries = @{}; $bootFail = $null
$want = if ($Only) { @($Only -split ',' | ForEach-Object { [int]$_.Trim() }) } else { $null }
$started = Get-Date; $n = 0
try {
  while ($true) {
    $todo = if ($names.Count) { @(($(if ($want) { $want } else { 0..($total - 1) })) | Where-Object { -not $rows.ContainsKey($_) -and $_ -lt $total }) } else { $want }
    if ($names.Count -and -not $todo.Count) { break }
    $n++; $log = Start-Run $todo $n
    Write-Host "Run $n on port $Port$(if ($todo) { ': levels ' + ($todo -join ',') })"
    $seen = 0; $last = Get-Date; $ended = $false
    while ($true) {
      Start-Sleep 2
      $lines = @(Read-Smoke $log)
      for (; $seen -lt $lines.Count; $seen++) {
        $last = Get-Date; $s = $lines[$seen]
        if ($s.StartsWith("SMOKE-LEVELS`t")) { $f = $s.Split("`t"); $total = [int]$f[1]; $names = $f[2..($f.Count - 1)]; Write-Host "  the game has $total levels" }
        elseif ($s.StartsWith("SMOKE-ROW`t")) { $f = $s.Split("`t"); $rows[[int]$f[1]] = @{ i = [int]$f[1]; name = $f[2]; result = $f[3]; secs = $f[4]; msg = $f[5] }; Write-Host ("  {0} {1} {2} {3}s {4}" -f $f[1], $f[2], $f[3], $f[4], $f[5]) }
        elseif ($s -clike 'SMOKE game did not boot*') { $bootFail = $s.Substring(6) }
        elseif ($s -ceq 'SMOKE END') { $ended = $true }
      }
      if ($ended) { break }
      if (((Get-Date) - $last).TotalSeconds -gt $Stall) { Write-Host "  nothing for $Stall s: restarting Edge and the server" -ForegroundColor Yellow; break }
    }
    Stop-Run
    if ($bootFail) { break }
    if (-not $ended -and $names.Count) {
      # (the level it stuck on: the first one still to do; one more try, then STALL)
      $stuck = @(($(if ($want) { $want } else { 0..($total - 1) })) | Where-Object { -not $rows.ContainsKey($_) -and $_ -lt $total })[0]
      $tries[$stuck] = 1 + [int]$tries[$stuck]
      if ($tries[$stuck] -ge 2) { $rows[$stuck] = @{ i = $stuck; name = $names[$stuck]; result = 'STALL'; secs = ''; msg = "stuck twice (no progress for $Stall s)" }; Write-Host "  $stuck $($names[$stuck]) STALL" }
    }
    if (-not $names.Count -and $n -ge 3) { throw "The smoke page never reported the level list (see $work)." }
  }

  if ($bootFail) { $result = $bootFail } else {
    $list = @($rows.Values | Sort-Object { $_.i })
    $c = { param($k) @($list | Where-Object { $_.result -eq $k }).Count }
    $w = [Math]::Max(5, ($list | ForEach-Object { $_.name.Length } | Measure-Object -Maximum).Maximum)
    $txt = @("Valinor smoke test, $($started.ToString('yyyy-MM-dd HH:mm')), sim=${Sim}s timeout=${Timeout}s, $([int]((Get-Date) - $started).TotalMinutes) min in headless Edge$(if ($n -gt 1) { ", $($n - 1) restart(s)" })",
      "$($list.Count) levels: $(& $c PASS) pass, $(& $c FAIL) fail, $(& $c TIMEOUT) timeout, $(& $c WARN) warn$(if (& $c STALL) { ", $(& $c STALL) stall" })", '',
      ('{0,3}  {1}  {2}  {3,5}  first message' -f '#', 'level'.PadRight($w), 'result ', 'secs'))
    foreach ($r in $list) { $txt += ('{0,3}  {1}  {2}  {3,5}  {4}' -f $r.i, $r.name.PadRight($w), $r.result.PadRight(7), $r.secs, $r.msg).TrimEnd() }
    $result = $txt -join "`r`n"
  }
  Write-Host ''; Write-Host $result
  if ($Out) { [IO.File]::WriteAllText([IO.Path]::GetFullPath($Out), $result + "`r`n", (New-Object Text.UTF8Encoding($false))); Write-Host "`nSaved to $Out" }
} finally { Stop-Run; Start-Sleep 1; try { [IO.Directory]::Delete($work, $true) } catch { } }   # (Edge's profiles run to hundreds of MB a run)
