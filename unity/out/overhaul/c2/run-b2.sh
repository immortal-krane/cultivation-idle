cd /c/Users/keife/Project/cultivation-idle/unity; mkdir -p out/overhaul/c2; X=out/overhaul/c2; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3 4 5 6 7 8; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -qi "fortnite\|STOPPED our own game" $X/$n.txt.log || break; echo "Fortnite opened or memory ran out: this run does not count, it is played again"; done
  grep "^FAIL\|^LOOK\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/c2/$n -savecheck "$@"; }
r() { tour rooms-$1 rooms -from "$2" -only "$3" -each -shots; }
X=out/overhaul/c2b; mkdir -p $X; export PACK=World
tour() { local n=$1; shift; run $n $Q tour overhaul/c2b/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
idle() { local n=0 s; while s=$(powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")" 300 | tr -d '\r'); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting for a quiet PC $(date +%T): $s"; [ $n -gt 240 ] && { echo "NOT PLAYED, the PC was never quiet: $1"; return 1; }; sleep 45; done; }
r gate 270,0,60 cityGateGrand
r hillside 109,-69,60 resCommonE,resCommonA,resCommonB,resCommonC,resCommonD
r bloodTower -2404,-3466 bloodTower
r tidewatch 9950,321 resCommonA,resCommonB,barn
r wilds 10530,-4856 hmWilds,countryStore,stiltHouse
run rooms-each $Q tour overhaul/c2b/rooms-each -savecheck rooms -each -shots
tour life life -shots
tour gaits gaits -shots
run doors-folk $Q run $H/doors/doors-check.py folk
run map $Q run $H/map/map-check.py -shots; keep map-pics mapcheck
tour herdlife herdlife -shots
for l in azureFoothills blackwindMarsh leviathanCoast southernWilds; do run story-$l $Q run $H/stories/story-check.py c2b-$l $l -- -shots; done
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do run qi-$l $Q run $H/stories/story-check.py c2bqi-$l qi $l; done
run walks $Q run $H/batch/chain.py after willowmere,kunlun --only walks --now
tour shelter shelter -shots
tour shelter-redDust shelter -land redDust -shots
tour shelter-out shelter -stayout
run folk $Q run $H/folk/folk-check.py -shots; keep folk-pics folkcheck
tour weather weather -shots
run acts $Q run $H/acts/acts-check.py -shots; keep acts actscheck
tour lighter views -views "$F" -lighter
tour calm views -views "$P/out/overhaul/b1/incloud.txt" -calm
# the fights use the real mouse and the front window: only when nobody is at the PC
export FRONT=1
idle hunts && { run hunts $Q run $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck; }
idle den && { run den $Q run $H/hunts/hunts-check.py -den -shots; keep den-pics huntscheck-den; }
idle perch && { run perch $Q run $H/hunts/hunts-check.py -den -perch -shots; keep perch-pics huntscheck-den; }
export FRONT=0
echo "== C2B ROUND DONE $(date +%T)"
