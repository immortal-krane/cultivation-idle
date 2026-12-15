# A new cultivator made with the keyboard alone, by real key presses in the packaged game
# (unity/Builds/World): the name is spelled with the letters the menus and the walk also listen to, and every
# row is reached with the arrows.
#   powershell -ExecutionPolicy Bypass -File unity/tools/keys-check.ps1
# It opens a window for about a minute and needs it in front: leave the keyboard alone. It types only while
# the game's own window has the focus, and stops if anything else takes it.
$ErrorActionPreference = 'Stop'
$out = Join-Path $PSScriptRoot '..\out\keyscheck'
if (Test-Path $out) { Remove-Item -Recurse -Force $out }
$out = (New-Item -ItemType Directory -Force $out).FullName
$exe = (Resolve-Path (Join-Path $PSScriptRoot '..\Builds\World\AscendantDao.exe')).Path
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Front {
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr w, out uint pid);
  [DllImport("user32.dll")] static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
  [DllImport("user32.dll")] static extern uint MapVirtualKey(uint code, uint kind);
  // Pressed as a keyboard does: by its place on the board, and held for a few frames. (SendKeys lets go at once, and
  // sends the arrows as the number pad's.)
  static void Put(int scan, bool extended, bool up) { keybd_event((byte)MapVirtualKey((uint)scan | (extended ? 0xE000u : 0u), 3), (byte)scan, (extended ? 1u : 0u) | (up ? 2u : 0u), UIntPtr.Zero); }
  public static void Press(int scan, bool extended, bool shift) {
    if (shift) Put(0x2A, false, false);
    Put(scan, extended, false); System.Threading.Thread.Sleep(70); Put(scan, extended, true);
    if (shift) Put(0x2A, false, true);
  }
  public static uint Pid() { uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return p; }
}
'@
$game = Start-Process $exe -PassThru -ArgumentList "-savecheck keys -account `"$out\account`" -out `"$out`" -logFile `"$out\keys.log`" -screen-width 1600 -screen-height 900 -screen-fullscreen 0"
try {
  for ($i = 0; $i -lt 120 -and -not (Test-Path "$out\ready"); $i++) { Start-Sleep -Milliseconds 500 }
  if (-not (Test-Path "$out\ready")) { throw 'the creation never opened' }
  (New-Object -ComObject WScript.Shell).AppActivate($game.Id) | Out-Null
  Start-Sleep 1
  # The name; Enter to finish it; down to "A man", right to "A woman", Enter; down twice to "Next", Enter; then the
  # button already chosen on each screen: next, the first manual, the first weapon, begin.
  $board = @{ W = 0x11; A = 0x1E; D = 0x20; E = 0x12; S = 0x1F; Q = 0x10; Space = 0x39; Enter = 0x1C; Down = 0x150; Right = 0x14D }
  $keys = '^W','A','D','E','Space','^S','Q','Enter','Down','Right','Enter','Down','Down','Enter','Enter','Enter','Enter','Enter'
  foreach ($k in $keys) {
    if ([Front]::Pid() -ne $game.Id) { throw 'the game is not in front: nothing more was typed' }
    $at = $board[$k.TrimStart('^')]
    [Front]::Press($at -band 0xFF, $at -ge 0x100, $k.StartsWith('^'))
    Start-Sleep -Milliseconds 400
  }
  if (-not $game.WaitForExit(30000)) { throw 'the game did not finish' }
  $said = Get-Content "$out\savecheck-keys.txt" -Encoding UTF8
  $said
  if ($said -match '^made Wade Sq, female, ') { 'PASS a name with W, A, S, D, E and Q in it, and every screen by keyboard' } else { 'FAIL'; exit 1 }
}
finally { if (-not $game.HasExited) { Stop-Process -Id $game.Id } }
