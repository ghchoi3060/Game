# 색칠 '내 사진' 배치(작업 스케줄러가 5분마다 실행, Claude 를 부르지 않아 토큰 없음).
# 재미나이 API 키(.gemini-key.json)가 있으면 대기 사진을 자동으로 그림으로 바꿔 돌려준다(photo-jobs.mjs auto).
# 키가 없거나 한도에 걸려 남은 사진이 있으면 Windows 알림. 같은 수로는 한 번만 알린다(photo-work/.notified).
$ErrorActionPreference = 'SilentlyContinue'
$jobs = Join-Path $PSScriptRoot 'photo-jobs.mjs'
$log = Join-Path $PSScriptRoot 'photo-work\auto.log'
New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
function Show-Note($text) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $ni = New-Object System.Windows.Forms.NotifyIcon
  $ni.Icon = [System.Drawing.SystemIcons]::Information
  $ni.Visible = $true
  $ni.ShowBalloonTip(15000, '솔솔놀이 색칠', $text, [System.Windows.Forms.ToolTipIcon]::Info)
  Start-Sleep -Seconds 16
  $ni.Dispose()
}
$auto = ''
if (Test-Path (Join-Path $PSScriptRoot '.gemini-key.json')) {
  $out = & node $jobs check
  if ($out -match 'wait\s+[1-9]') {
    $auto = (& node $jobs auto) -join "`n"
    Add-Content -Path $log -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm') + "`n" + $auto) -Encoding utf8
    if ($auto -match 'auto done (\d+) fail (\d+)') { $d = [int]$Matches[1]; $f = [int]$Matches[2]
      if ($d -gt 0 -or $f -gt 0) { Show-Note ("사진 $d 장을 색칠판으로 바꿔 보냈어요" + $(if ($f -gt 0) { " (실패 $f 장)" } else { '' })) } }
  }
}
$out = & node $jobs check
$n = 0; if ($out -match 'wait\s+(\d+)') { $n = [int]$Matches[1] }
$mark = Join-Path $PSScriptRoot 'photo-work\.notified'
$prev = 0; if (Test-Path $mark) { $prev = [int](Get-Content $mark -Raw) }
Set-Content -Path $mark -Value $n -Encoding ascii
if ($n -gt 0 -and $n -ne $prev) {
  if ($auto -match 'locked') { Show-Note "재미나이 한도라 사진 $n 장이 내일 바뀌어요" }
  elseif ($auto) { Show-Note "자동 변환이 안 된 사진 $n 장 — Claude 에게 '사진 변환 처리해줘'" }
  else { Show-Note "변환을 기다리는 사진 $n 장 — Claude 에게 '사진 변환 처리해줘'" }
}
