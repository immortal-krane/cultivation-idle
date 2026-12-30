# 48 hidden finds, each its own thing: made, 2026-12-22

Until now all 48 secrets shared five pieces (cairn, jar, chest, bones, hollow). Now each has its own, made to match its hint in
`SECRETS.md`, and a second copy of how it looks once it has been searched. Places, ids, words, rewards and the 7 m find distance are as they were.

- **Models:** `art/blender/steamkit/finds.py`, set `finds`, 96 props with their own colour sheet. The shared kit is not touched.
- **Weight:** 172 to 3,661 triangles each; about 82,000 for all 96, and a land shows three.
- **Code:** `finds.patch`. The right piece for each id, the swap when it is searched (`SecretFind.cs`, new; Unity makes its `.meta`), and the old five
  if a model is missing. The same patch lights the Glass Field over its two marks and lets Kilnrow have its own cavern.
- **Pictures:** `structures/finds-5.jpg` (left as found, right searched). `finds-1` to `finds-4` follow when Blender may run; all 48 were looked at from front and side in drawings made by code.

## To put it in
Once, for all lands, when nobody else holds Unity:

```
blender --background --factory-startup --python art/blender/steamkit/build.py -- --set finds
git apply unity/out/handover/world-overhaul/prep/finds.patch
```

Then let Unity import and compile. A land shows its finds after its next rebuild; lands built before that keep the old five.

## Look at
1. One find of each kind, unsearched, then searched: it changes at once, and is still searched after a save and a load.
2. Finds against a bank or a wall: some reach 1.4 to 1.55 m from their middle at the back (`sandChest`, `marshBones`, `jungleBones`, `peakBones`, `fenHollow`).
3. `kunlunCairn` and `soulStones` are tall on purpose: their hints send the player to something that can be seen.

4. Soul Valley: `find_soulStones` takes the place of the `secretStone` line in sheet 10. Use this patch and not that line.

## Not checked
Nothing here was seen in Unity. The patch compiles in a copy with no errors, and applies to today's files, before or after the 18 other patches that still wait.
