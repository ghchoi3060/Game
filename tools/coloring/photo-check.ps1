# 색칠 '내 사진' 배치(작업 스케줄러가 5분마다 실행).
# 1) 재미나이 API 키(.gemini-key.json)가 있으면 photo-jobs.mjs auto 로 바꾼다(지금은 키 없음 — 사용자가 유료 결제 안 함).
# 2) 키가 없고 대기 사진이 있으면 Claude 를 몰래 실행해 웹 재미나이로 바꾼다(photo-web.md, 사용자 2026-12-21).
#    엣지가 켜져 있고 Claude 확장이 연결돼 있어야 한다. 한도(locked)면 부르지 않는다. 실패하면 30분 쉬고 다시.
# 3) 그래도 남은 사진이 있으면 Windows 알림. 같은 수로는 한 번만 알린다(photo-work/.notified).
$ErrorActionPreference = 'SilentlyContinue'
$jobs = Join-Path $PSScriptRoot 'photo-jobs.mjs'
$game = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$work = Join-Path $PSScriptRoot 'photo-work'
$log = Join-Path $work 'auto.log'
New-Item -ItemType Directory -Force $work | Out-Null
function Show-Note($text) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $ni = New-Object System.Windows.Forms.NotifyIcon
  $ni.Icon = [System.Drawing.SystemIcons]::Information
  $ni.Visible = $true
  $ni.ShowBalloonTip(15000, '솔솔놀이 색칠', $text, [System.Windows.Forms.ToolTipIcon]::Info)
  Start-Sleep -Seconds 16
  $ni.Dispose()
}
function Write-Log($text) { Add-Content -Path $log -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm') + ' ' + $text) -Encoding utf8 }
$auto = ''
$out = & node $jobs check
if ($out -match 'wait\s+[1-9]' -and (Test-Path (Join-Path $PSScriptRoot '.gemini-key.json'))) {
  $auto = (& node $jobs auto) -join "`n"
  Write-Log $auto
  if ($auto -match 'auto done (\d+) fail (\d+)') { $d = [int]$Matches[1]; $f = [int]$Matches[2]
    if ($d -gt 0 -or $f -gt 0) { Show-Note ("사진 $d 장을 색칠판으로 바꿔 보냈어요" + $(if ($f -gt 0) { " (실패 $f 장)" } else { '' })) } }
} elseif ($out -match 'wait\s+[1-9]' -and $out -notmatch 'locked') {
  # 웹 재미나이(Claude). 한 번에 하나만, 실패 뒤엔 30분 쉼
  $mark = Join-Path $work '.web-last'
  $skip = $false
  if (Test-Path $mark) {
    $last = (Get-Content $mark -Raw).Trim() -split ' ', 2
    $age = ((Get-Date) - [datetime]::Parse($last[0])).TotalMinutes
    if ($last[1] -eq 'running' -and $age -lt 40) { $skip = $true }
    if ($last[1] -eq 'error' -and $age -lt 30) { $skip = $true }
  }
  $ext = Get-ChildItem "$env:USERPROFILE\.vscode\extensions" -Directory -Filter 'anthropic.claude-code-*' |
    Sort-Object { [version](($_.Name -replace '^anthropic\.claude-code-', '') -replace '-.*$', '') } -Descending |
    ForEach-Object { Join-Path $_.FullName 'resources\native-binary\claude.exe' } | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $skip -and $ext) {
    Set-Content -Path $mark -Value ((Get-Date -Format 's') + ' running') -Encoding ascii
    # 받는 창 서버(127.0.0.1:8765)가 없으면 켠다
    $tc = New-Object System.Net.Sockets.TcpClient
    try { $tc.Connect('127.0.0.1', 8765) } catch {}
    if (-not $tc.Connected) { Start-Process -FilePath 'node' -ArgumentList (Join-Path $PSScriptRoot 'receive.mjs') -WorkingDirectory $game -WindowStyle Hidden; Start-Sleep -Seconds 2 }
    $tc.Close()
    $res = ''
    try {
      $prompt = 'Follow tools/coloring/photo-web.md exactly (read it first). Convert the waiting family photos with the Gemini web page, then print the RESULT line.'
      $o = Join-Path $work 'web-out.txt'
      $p = Start-Process -FilePath $ext -ArgumentList @('-p', ('"' + $prompt + '"'), '--chrome', '--allowedTools', '"Bash(node tools/coloring/photo-jobs.mjs:*),Read,ToolSearch,mcp__claude-in-chrome"') `
        -WorkingDirectory $game -WindowStyle Hidden -RedirectStandardOutput $o -RedirectStandardError (Join-Path $work 'web-err.txt') -PassThru
      if (-not $p.WaitForExit(35 * 60 * 1000)) { $p.Kill(); $res = 'RESULT done 0 left ? error: timeout' }
      $txt = Get-Content $o -Raw -Encoding utf8
      $m = [regex]::Matches($txt, 'RESULT[^\r\n]*'); if ($m.Count) { $res = $m[$m.Count - 1].Value } elseif (-not $res) { $res = 'RESULT done 0 left ? error: no result' }
    } catch { $res = 'RESULT done 0 left ? error: ' + $_.Exception.Message }
    Write-Log ('web ' + $res)
    $state = if ($res -match 'error') { 'error' } else { 'ok' }
    Set-Content -Path $mark -Value ((Get-Date -Format 's') + ' ' + $state) -Encoding ascii
    $auto = $res
    if ($res -match 'done (\d+)' -and [int]$Matches[1] -gt 0) { Show-Note ('사진 ' + $Matches[1] + ' 장을 색칠판으로 바꿔 보냈어요') }
    if ($res -match 'locked') { $auto = 'locked' }
  }
}
$out = & node $jobs check
$n = 0; if ($out -match 'wait\s+(\d+)') { $n = [int]$Matches[1] }
$nf = Join-Path $work '.notified'
$prev = 0; if (Test-Path $nf) { $prev = [int](Get-Content $nf -Raw) }
Set-Content -Path $nf -Value $n -Encoding ascii
if ($n -gt 0 -and $n -ne $prev) {
  if ($auto -match 'locked' -or $out -match 'locked') { Show-Note "재미나이 한도라 사진 $n 장이 내일 바뀌어요" }
  elseif ($auto) { Show-Note "자동 변환이 안 된 사진 $n 장 — 엣지가 켜져 있는지 확인하거나 Claude 에게 '사진 변환 처리해줘'" }
  else { Show-Note "변환을 기다리는 사진 $n 장 — Claude 에게 '사진 변환 처리해줘'" }
}
