#!/usr/bin/env bash
# game code compiled without Unity, with every new script added to E1's list
cd /c/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam; X=../out/overhaul; mkdir -p $X/f1/dll
sed 's#overhaul/e1/dll/#overhaul/f1/dll/#g' $X/e1/dll/game.rsp > $X/f1/dll/game.rsp
echo >> $X/f1/dll/game.rsp; for f in $(find Assets/Scripts/Game -name "*.cs"); do tr "\\\\" "/" < $X/f1/dll/game.rsp | grep -qiF "$f" || { echo "\"$f\"" >> $X/f1/dll/game.rsp; }; done
D="/c/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor/Data/DotNetSdk"; "$D/dotnet.exe" "$D/sdk/8.0.318/Roslyn/bincore/csc.dll" -nologo @$X/f1/dll/game.rsp 2>&1 | grep -E "error" | head -20; ls -la --time-style=+%T $X/f1/dll/AscendantDao.Game.dll
