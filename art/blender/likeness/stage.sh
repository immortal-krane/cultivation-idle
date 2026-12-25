# source stage.sh: STAGE=mortal (default), early, mid or high picks the look; S its scratch folder, N its sheet number
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad"; P=../../../ModelReferences/PlayerConcepts/Stages; export STAGE="${STAGE:-mortal}"
case $STAGE in mortal) N=01;; early) N=02; S="$S/early";; mid) N=03; S="$S/mid";; high) N=04; S="$S/high";; *) echo "no such stage: $STAGE"; exit 1;; esac
