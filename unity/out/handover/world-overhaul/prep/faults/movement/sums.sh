# bash sums.sh <the folder together.cjs worked in>: the sums of the stick and the water, with the drafts on, outside Unity.
T=$(cd "$1" && pwd) || exit 1; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$T/sums"; cp "$H/sums.cs" "$T/sums/Dry.cs"; cd "$T/sums" || exit 1
D="C:/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor/Data"; G=../case-all/game.dll; C=$(ls "$D/DotNetSdk/sdk")
U="C:/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor/Data/Managed/UnityEngine/UnityEngine.CoreModule.dll"
cp $G ./game.dll; cp "$U" .; R=$(ls -d "$D/DotNetSdk/shared/Microsoft.NETCore.App/"* | tail -1)
refs=(); for f in System.Runtime System.Console System.Private.CoreLib netstandard mscorlib; do refs+=("-r:$R/$f.dll"); done
"$D/DotNetSdk/dotnet.exe" "$D/DotNetSdk/sdk/$C/Roslyn/bincore/csc.dll" -nologo -nostdlib -noconfig -t:exe -out:dry.dll "${refs[@]}" -r:game.dll -r:UnityEngine.CoreModule.dll Dry.cs || exit 2
echo "{\"runtimeOptions\":{\"framework\":{\"name\":\"Microsoft.NETCore.App\",\"version\":\"$(basename "$R")\"}}}" > dry.runtimeconfig.json
"$D/DotNetSdk/dotnet.exe" dry.dll
