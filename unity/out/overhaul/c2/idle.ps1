# prints "busy: why" or "quiet": nobody at the keys for 5 minutes, no Fortnite, no Unity, no game of ours, no Blender that works (an idle window of it may stay open)
Add-Type @'
using System; using System.Runtime.InteropServices;
public class Idle { [StructLayout(LayoutKind.Sequential)] struct L { public uint s; public uint t; } [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref L l); public static uint Sec() { L l = new L(); l.s = 8; GetLastInputInfo(ref l); return ((uint)Environment.TickCount - l.t) / 1000; } }
'@
$need = if ($args.Count) { [int]$args[0] } else { 300 }
$why = @(); if ([Idle]::Sec() -lt $need) { $why += "input $([Idle]::Sec()) s ago" }
if (Get-Process | ? { $_.ProcessName -match 'fortnite' }) { $why += 'fortnite' }; if (Get-Process Unity -EA SilentlyContinue) { $why += 'unity' }; if (Get-Process AscendantDao -EA SilentlyContinue) { $why += 'our game' }
$a = @{}; Get-Process blender -EA SilentlyContinue | % { $a[$_.Id] = $_.CPU }; if ($a.Count) { Start-Sleep 5; Get-Process blender -EA SilentlyContinue | % { if ($_.WorkingSet64 -gt 1GB -or ($_.CPU - $a[$_.Id]) -gt 0.5) { $why += "blender $($_.Id)" } } }
if ($why) { 'busy: ' + ($why -join ', ') } else { 'quiet' }
