# Short runs for the end of the night script (e8-night.sh), World-e8: what the runs of 1 January left open in the Venom Jungle, the Ember Wastes and Kunlun.
#   . docs/world-plan/finish/e8-night-quick.sh      on the line before "m=$(grep -c ..." of e8-night.sh, so that the count holds them too
# It uses that script's own words (acc, one, fresh, $N, $E, $X, $D) and starts nothing but the game. Every run has an account of its own, copied from one that has played.
# "Three doors with a lamp" (E213.play, E233.play, E233.2b to 2d) is not here: n-festival-venomJungle-2027-08-08 plays it.
day() { node $D/views-days.mjs $A/slot0.json $1 $2 | tail -1; } # lets the days go by until day % $1 is $2; the game has to start soon after
free() { node $N $A stock $1 --fetch all 2>&1 | tail -1 | cut -c1-140; }

# 1. the Moth Market's last task, in the dark, every third night (E217.1d, E217.play)
acc quick-moth $X/night-acc-sit-venomJungle
fresh n-quick-moth && { node $N $A ready venomJungle 2>&1 | tail -1 | cut -c1-140; day 3 0; }
one 10 n-quick-moth -places -only venomJungle:mothMarket -play -rounds 3 -pages

# 2. the outer examination on its day (E377.1f, E377.o1), the brewing contest on its day (E388.1), and with them the next depths of the two benches and of the flame (E368.1c, E382.1c)
acc quick-pills $X/night-acc-uses-emberWastes; P=emberWastes:pillOuter,emberWastes:pillTerraces,emberWastes:warmSnowHermitage,emberWastes:pillVault
fresh n-quick-exam && { free emberWastes; day 10 7; }
one 10 n-quick-exam -places -only $P -use -shots
fresh n-quick-contest && { free emberWastes; day 12 5; }
one 10 n-quick-contest -places -only $P -use -shots

# 3. Kunlun: up again from the footprints and the sill (E302.1d, E294.1e), a dish ordered (run 1) and fetched (run 2: nothing is taken off the list before it, E310.1a)
acc quick-kunlun $X/night-acc-uses-kunlun; P=kunlun:struckTable,kunlun:westDoor,kunlun:townUnderfall
fresh n-quick-kunlun-1 && { free kunlun; day 1 0; }
one 10 n-quick-kunlun-1 -places -only $P -use -shots
fresh n-quick-kunlun-2 && day 7 0
one 10 n-quick-kunlun-2 -places -only $P -use -shots
# The night crate (E304.1) is not here: -use comes by at 10:30, 15:30, 20:30 and 5:30, and the crate goes from 21 to 4.

# 4. pictures: the new rope and the old end (E234.1c), the false light out (E374.1d), the nests after the morning on which the cranes leave (E389.2c)
acc quick-rope $X/night-acc-sit-venomJungle;     one 10 n-quick-rope  -savecheck views -views $(pwd -W)/$D/views-quick-rope.txt
acc quick-light $X/night-acc-uses-emberWastes;   one 10 n-quick-light -savecheck views -views $(pwd -W)/$D/views-quick-light.txt
acc quick-nests unity/out/e7/places-emberWastes/account; one 10 n-quick-nests -savecheck views -views $(pwd -W)/$D/views-quick-nests.txt
# the places of the jungle that no picture shows well, by day and by night: the mouths of two tombs, the kennels, the hut of Old Hundred Poisons, the ninth fall (E197, E203, E209, E216, E222 .play)
acc quick-places $X/night-acc-sit-venomJungle; one 10 n-quick-places -savecheck views -views $(pwd -W)/$D/views-quick-places.txt
# the Envoy's Tomb inside, with its doors open (E197.1a)
acc quick-tomb $X/night-acc-sit-venomJungle; one 10 n-quick-tomb -savecheck under -only venomJungle:envoysTomb -shots
# 5. what was so far only answered from another place: with -only one place the cultivator stands in it the whole time. A later day for each run, because these go on once a day
acc quick-mare $X/night-acc-uses-venomJungle # salt on three more mornings, then once round with her (E200.1c)
for n in 1 2 3 4; do fresh n-quick-mare-$n && day 1 0; one 10 n-quick-mare-$n -places -only venomJungle:windmaneFlats -play -rounds 2 -pages; done
acc quick-cranes $X/night-acc-uses-emberWastes # the morning on which they leave (E369.2c)
fresh n-quick-cranes && { free emberWastes; day 24 16; }
one 10 n-quick-cranes -places -only emberWastes:ashCraneRookery -play -rounds 2 -pages
acc quick-buyer $X/night-acc-uses-emberWastes # the buyer from the coast, there one day in three (E387.1d); met or not stands in the save: emberWastes:townSaltash.buyer.met
for n in 1 2 3 4; do fresh n-quick-buyer-$n && day 1 0; one 10 n-quick-buyer-$n -places -only emberWastes:townSaltash -use -shots; done
acc quick-pool unity/out/e7/rest-acc-frostpeak # the water let out in Warmwater (E167.1a, E167.o1)
fresh n-quick-pool && { node $N $A ready frostpeak 2>&1 | tail -1 | cut -c1-140; day 7 4; } # he lets it out on one day in seven
one 10 n-quick-pool -places -only frostpeak:townWarmwater -play -rounds 3 -pages
echo "== QUICK DONE $(date +%T)"
