# 색칠 '내 사진' 대기 확인(작업 스케줄러가 5분마다 실행, Claude 를 부르지 않아 토큰 없음).
# 대기 요청이 있으면 Windows 알림을 띄운다. 같은 수로는 한 번만 알린다(tools/coloring/photo-work/.notified).
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$out = & node (Join-Path $PSScriptRoot 'photo-jobs.mjs') check
$n = 0; if ($out -match 'wait\s+(\d+)') { $n = [int]$Matches[1] }
$mark = Join-Path $PSScriptRoot 'photo-work\.notified'
New-Item -ItemType Directory -Force (Split-Path $mark) | Out-Null
$prev = 0; if (Test-Path $mark) { $prev = [int](Get-Content $mark -Raw) }
Set-Content -Path $mark -Value $n -Encoding ascii
if ($n -gt 0 -and $n -ne $prev) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $ni = New-Object System.Windows.Forms.NotifyIcon
  $ni.Icon = [System.Drawing.SystemIcons]::Information
  $ni.Visible = $true
  $ni.ShowBalloonTip(15000, '솔솔놀이 색칠', "변환을 기다리는 사진 $n 장 — Claude 에게 '사진 변환 처리해줘'", [System.Windows.Forms.ToolTipIcon]::Info)
  Start-Sleep -Seconds 16
  $ni.Dispose()
}
