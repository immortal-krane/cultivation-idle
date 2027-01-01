# after-e9-kilns-go-out: no smoke from the Soul Kilns once their fires are out

**Written 1 January. Compiled outside Unity with no errors. NOT PLAYED.** Line SV9 (second half), row E095.r1, FAULTS.md.

- **Why it smoked:** every kiln chimney is lit twice. The plan's own smoke did stop. `Hearths.cs` also lights each `kilnChimney` by the name of its model, for ever, and never heard that the fires are out.
- **The mend:** a kiln yard counts as one place. When its fires are out, no kiln chimney within 45 m smokes, so the yard's second chimney stops too. Only the Soul Kilns have such a "smoke off"; every other kiln smokes as before.
- **Files:** `Hearths.cs`, `Changed.cs`, new `LastLandsTour.Kilns.cs`. No land build, no words, nothing saved. **Switch:** `-kilnsmoke` is as it was.
- **Check:** `-only kilns -shots`; with `-kilnsmoke` it must say FAIL. It makes the fires go out for itself and changes no save.
- **Look at:** `lastlands-kilns-burn` and `-kilns-out`: two columns, then none.
