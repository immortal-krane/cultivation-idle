# after-e9-people-with-arms: the drill, the guards, the stopped wagon, the robbers, the porters, and a fuller road

**Written 1 January. Compiled outside Unity with no errors, together with all fourteen on `set-10.txt`. NOT PLAYED, and no picture yet.** Lines AZ10 (L1514), RD6 (L1791, L1803), G18 (L3174, L3183) and the people of CO1 (L2202).

- **Cloudrest's arena, six to nine in the morning:** four go through the same cuts together, two spar with staves beside them.
- **Red Dust City, the two stores with a loading ramp, six to nine in the evening:** two guards before each. They look at whoever comes close.
- **A road of the Red Dust, about half past eight to four, three days in ten, while the one who takes toll there lives:** a wagon that was stopped, its driver down beside it, a guard and a robber at blows, another of each facing one another. Come near and the robbers look up; three seconds later they run.
- **A camp of robbers who let one pass (L3183)** is there already: `camp` in `Bystanders.More.cs`, four of them round a fire by the watchtower. They draw no weapon and run from a fight. Nothing new for it here.
- **Tidewatch's goods, seven to five:** two porters carry sacks from one heap to the other, one keeps the tally.
- **The Red Dust's two roads:** twice as many walkers, most of them porters, and a caravan of six with two guards at two hours of the morning. All are in before nine in the evening. Porters carry what their model carries: there is no new load on anybody.
- **Nobody of these** can be struck, robbed, helped or paid. Nothing is saved or asked of the engine.
- **Files:** `Bystanders.cs`, `Bystanders.More.cs`, `School.Carts.cs` (one word), `TownWalkers.cs`, new `Bystanders.Arms.cs`, `Bystanders.Loads.cs`, `LastLandsTour.Armed.cs`. **Switches:** `-noarmed`, and `-fewonroads` for the roads.
- **Check:** `-only armed -shots`; also `-only walkers,bytheway,bouts`, for they share the code. With `-noarmed` and with `-fewonroads` it must say FAIL.
- **Look at** `lastlands-armed-*`: do the guards stand before the ramp and not on it; is the wagon beside the road; do the four cut at the same moment; do the arms hold the sack and not the air.
