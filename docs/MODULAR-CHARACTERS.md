Ascendant Dao | Modular characters for Steam and web
Decision: Build a small custom assembly system in Unity and Three.js. Use Blender as the source of truth for body proportions, attachment seams, skin weights and animations. Start with the tools already in the project. Defer paid tools until the first dressed prototype exposes a specific bottleneck.

First playable result: In a local Cloudrest preview, change the head, hair and outer robe while the player walks, then sit for one meditation loop. Repeat on both body types and in a web preview. The same saved appearance must produce the same recognizable character in both editions. Approve that result before commissioning a wardrobe or authoring the remaining cultivation animations.

This is the character foundation for the [production plan](CULTIVATORS-AND-ARTWORK-PLAN.md). The 12-icon pilot can proceed independently.
1. What to use
Tool	Work it owns	When to use it
Blender	Body sculpt, retopology, matching neck seams, hair, garment fitting, UVs, skin weights, shape keys, animation and GLB export	Required for both bodies. Keep editable masters on the main PC.
Meshy	Rough shapes for hairstyles, ornaments and garment concepts	Optional. Bring selected shapes into Blender for cleanup. Never rely on independently generated parts to share seams, joints or proportions.
Krita or Blender Texture Paint	Painted colour, cloth patterns, face details, masks and material maps	Start here. Consider Substance 3D Painter for a larger material library.
Unity, C#, URP and glTFast	Character preview, part selection, skinned assembly, materials, animation playback and profiling	Use the current Steam project. Animation Rigging is available for corrective constraints if needed.
Three.js, React Three Fiber and TypeScript	Lightweight assembly using the same IDs and master assets, preview controls and illustrated fallback	Use the existing website rendering stack. Keep the normal idle interface available during loading.
Node.js and glTF Transform	Validate GLBs, generate part manifests and produce platform-specific exports	Extend the current scripts after the manual pilot passes.
Git and GitHub Desktop	Version the shared specification, scripts, metadata and approved exports	Check the repository's large-file policy before committing Blender sources or high-resolution textures.


Optional later tools include Marvelous Designer for difficult layered robe drape and a dedicated retopology tool for dense sculpts. Keep equipment, inventory, character stats and the appearance catalogue under the game's control. No character framework purchase is required for the pilot.
2. What exists and what can be reused
The inspected art/models/player-male.glb and player-female.glb each contain one mesh, one primitive, one material, 40,000 triangles, 67 skin joints and 42 animation clips. The joint names match in order. Bone rest transforms, skin bind matrices and garment fit still require comparison. Keep both originals as animation and appearance references. They do not expose independent face, hair and garment slots.

The Unity project already includes glTFast 6.21.0, URP 17.6.0 and Animation Rigging 1.4.1. Its unity/tools/sync-models.mjs script selects known assets and applies player-specific processing. The website has its own loading logic in src/world3d/playerModel.ts. A new folder alone will not register modular exports. Confirm the pilot assets survive each conversion before making code depend on them.
3. Build the smallest convincing set
Use a neutral A-pose with relaxed hands, clear space under the arms and legs slightly apart. Create a complete sculpt first so the head and neck join cleanly. The runtime body ends at the neck. The interchangeable head carries real facial geometry, ears and expression shapes. An invisible fitting head can help when modelling hair.
Slot	Pilot assets	Compatibility rule
Body	base-male-01 and base-female-01	One skeleton specification, one live skeleton per character. Use a consistent covered base layer for previews and fallback.
Head	Two faces fitted to each body	Duplicate the neck boundary from the corresponding body. Match loop positions, weights, normals and skin colour.
Hair	A tied topknot and a long half-up style	Test both faces. Allow fitted variants for different skull shapes.
Inner outfit	Inner robe, trousers, sash and boots in each fit	Treat as one selectable starting outfit until individual swaps are necessary.
Outer robe	Plain mortal cotton and pine-green cloud robes in each fit	Swap without changing the inner outfit. Author seated corrections if knee or sleeve intersections remain.
Accessory	One jade pendant	Attach to a named transform. Test with both collars.


With two bodies, two faces per body, two compatible hairstyles and two outer robes, the pilot has 16 core combinations before changing colour or accessories. Only count combinations that actually fit.
Blender work order
1. Import a copy of each existing player. Compare scale, axes, bone paths, rest transforms, inverse bind matrices and animation targets. Choose one reference rig and document intentional differences. Preserve the existing fallback models.
2. Fit a neutral body to the reference skeleton. Build clean deformation loops around shoulders, hips, knees and elbows. If hidden anatomy is missing under the old robe, rebuild it from the neutral body. Avoid cutting garment texture boundaries into a substitute body.
3. Create the neck seam and two fitted heads. Start with a neutral expression, blink and closed eyes for meditation. Use bounded shape keys for jaw, cheeks and nose. Keep seam vertices fixed across expressions. Test eyelids against the eyes.
4. Build the first outfit directly over the body. Transfer weights from the body, then manually correct cuffs, waist and split robe panels. Check seated and walking poses before fitting the other body. A shared skeleton does not make the two fits interchangeable.
5. Mark regions covered by garments. Hide only fully covered regions and restore them when the piece is removed. Keep overlap at cuffs, ankles and neckline. Test a complete outfit swap so temporary gaps never appear.
6. Inspect front, back, both sides and three-quarter views in rest, head turn, reach, deep knee bend, walk, run and seated meditation. Record the worst frame of any clipping and correct the source before export.
7. Export individual test parts with the same joint order, rest pose and origin. Keep skinned parts bound for export, rigid accessories separate and the clip library versioned. Check for duplicated rigs or animation data in the runtime package.
4. Shared assembly contract
Keep a single versioned catalogue shared by both clients. Start with a manual manifest, then generate validators. Proposed part fields include stable ID, slot, compatible body and head IDs, rig revision, variant paths, material preset, attachment path, coverage mask, conflicts, fallback ID, unlock reference and level of detail.

Example of a proposed cosmetic preset for a disposable fixture:
{
  "version": 1,
  "body": "base-male-01",
  "head": "head-male-02",
  "hair": "hair-topknot-01",
  "outfit": "inner-traveller-01",
  "outerRobe": "robe-pine-cloud-01",
  "accessories": ["pendant-jade-01"],
  "dye": "deep-jade"
}
- Save stable IDs and bounded customization values. Keep file paths, renderer quality, animation time and downloaded meshes out of saves. Resolve body-specific fit files from the catalogue.
- Resolve the entire compatible outfit first. Validate unlocks and conflicts, load all pieces, bind them, apply coverage, then commit the new appearance together. Keep the last valid outfit visible while loading. Ignore stale responses after a newer selection.
- Remap skinned parts to the live skeleton by verified bone path and compatible bind pose. Reject mismatches with a clear diagnostic. Use one animation controller or mixer per character. Keep rigid ornaments on named sockets.
- Unknown parts, older saves and unavailable assets should display the matching default outfit without erasing the original selection. Test migration with copies before adding appearance to the live save schema. Keep the existing character identity and all progression values intact.
- Cosmetic changes have no stat effects. The gameplay engine remains authoritative for equipped gear, progression and unlocked appearances.
5. Implementation milestones
Order	Deliverable	Evidence required before continuing
0. Baseline	Main-PC checkout, unchanged Cloudrest build, current web player and a disposable save	Capture the same character in both builds. Record revision, model hashes, clip list and frame times.
1. Blender proof	First body with two heads, two hairstyles and both robe variants	No neck gap, floating hair, broken wrists or exposed body sections during movement.
2. Unity preview	Separate test scene with body, face, hair, robe, dye, reset and pose controls	Switching parts preserves animation and position. Verify in a packaged Windows build.
3. Second fit and web parity	Fit the second body and implement the same catalogue in the web viewer	Compare all 16 combinations at full size and in the small Qi panel.
4. Cultivation pilot	A single 5–7 second seated breathing loop with closed eyes, stable hands and a Dantian anchor	Both fits pass the seated test. Artwork, Guide Qi, Space and tap targets remain usable during fallback.
5. Identity and progression	Character creation preview, save migration, racial attachments, physique presets and unlocked appearances	Reload and re-equip without changing earned stats. Confirm old saves and fallback.
6. Expand	Body and Soul loops, additional garments, companions, disciples and crowd variants	Compare frame time and memory against the baseline before increasing combinations.


Main PC and Unity
Use Blender and unity/AscendantDaoSteam on the main PC. Keep the current movement controller. Add a preview-only C# assembler, catalogue reader and validation scene. Match SkinnedMeshRenderer bones and rootBone to the live rig. Verify local bounds so seated sleeves and hair remain visible. Use shared materials and limited dye variants. Test via the existing glTFast import first. Use FBX only after demonstrating a specific clip or rig problem in that pipeline.

Cloudrest scenes are generated by the build workflow. Keep the preview reproducible in its own scene or scene builder. Follow [Unity setup](../unity/README.md) and [Steam integration milestones](STEAM-UNITY-PLAN.md). Use fixtures until the shared simulation is available. Native Unity effects can add secondary fabric motion only where profiling permits.
Website
Load an optimized GLB variant for the selected body and outfit only. Rebind skinned parts to the live Three.js skeleton with verified bind matrices. Cache reusable geometry and textures, track ownership and dispose unused variants. Begin with preset outfits on slower devices. Render only the visible chamber and preserve the illustrated mode on WebGL failure. Mobile creation should offer labelled selections, zoom, reset and a clear preview before confirmation.
Visual identity
Preserve the player's face as they progress. Start with plain woven cotton and allow increasingly detailed trim, fabric, ornaments and subtle effects. Use a broader stance and reinforced garments for Body, luminous fine embroidery for Soul, and flowing jade accents for Qi. Profession accessories can signal an alchemist, formation master or beast tamer. Make race-specific ears, horns, tails or wings conditional on supported rigs and compatible hairstyles. Avoid assigning permanent appearance changes to unconfirmed progression milestones.
6. Performance and acceptance
Proposed exploration budgets for a close-up Steam player, subject to measurement:
Component	Triangles
Body	15,000–25,000
Head	10,000–20,000
Hair	8,000–15,000
Clothing	15,000–30,000
Accessories	3,000–10,000
Total	51,000–100,000


Compare against the current 40,000-triangle player at the actual camera distance. Start near the low end. Use 2K textures on Steam, test 4K only for a visible close-up gain, and start with 1K–2K on the web. Reduce distant NPCs with simpler meshes, fewer materials and shared outfits. Track draw calls, skinning time, GPU memory, download size, load time and frame time. Proposed targets are 60 fps on the main PC and 30 fps in the standard web chamber.
- [ ] Validate catalogue IDs, fitting rules, missing parts, duplicate bones, hierarchy and unit scale.
- [ ] Capture all 16 combinations and stress-test rapid swaps with slow or failed loads.
- [ ] Check existing movement and interaction clips on both bodies. Verify one seated loop before the remaining animation work.
- [ ] Compare web and Unity screenshots from a shared fixture. Confirm intentional quality differences preserve identity.
- [ ] Repeat 20 outfit swaps and 20 road switches. Inspect retained meshes, textures, canvases and memory after settling.
- [ ] Test keyboard, touch, reduced motion, small-screen controls, fallback appearance, older saves and interrupted changes.
- [ ] Use focused checks after each change. Reserve full verification for an explicit /ship-game request.
If a pilot fails, disable modular assembly and use the unchanged player GLBs or illustrated portraits. Keep the original saves and wardrobe selections. The first production decision is whether the two faces and outfits look convincingly different while sharing a stable rig.