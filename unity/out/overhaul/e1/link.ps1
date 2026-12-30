# A second World out of hard links, with its own copies of the two code files: never write through the linked files
param($from, $to, $dll)
$n = 0; Get-ChildItem -LiteralPath $from -Recurse -File | ForEach-Object { $t = $to + $_.FullName.Substring($from.Length); $d = Split-Path $t; if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force $d | Out-Null }
  if ($_.Name -in 'AscendantDao.Game.dll','AscendantDao.Core.dll') { Copy-Item (Join-Path $dll $_.Name) $t } else { New-Item -ItemType HardLink -Path $t -Target $_.FullName | Out-Null }; $n++ }
"$n files"
