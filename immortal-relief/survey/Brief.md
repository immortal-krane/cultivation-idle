# Prompt 2 — Ascendant Dao • Immortal World visual plan

Work exclusively on the Immortal World plan and its offline 3D atlas. Use the current owner-edited ImmortalRelief file as the starting point. Show the proposed improvements in a separate editable HTML copy. Leave the Unity project, playable game, builds and saves untouched.

Use the [41 regional images](../ImmortalReliefGallery/index.html) as individual art directions. Match each by capital name. The [White Jade Immortal Sect](../ImmortalReliefGallery/White-Jade-Immortal-Sect.png) sets the standard for craftsmanship, material contrast and scale. Keep each land’s own building traditions.

Open [ImmortalRelief.html](../ImmortalRelief.html). I want to recognise each region from its silhouette at Horizon, its pattern of streets at Ridge and the way a stranger finds a doorway at Street. I want to feel the distance between kingdoms even after I can fly. Give every settlement something the people here know how to build because of where they live.

Start with the [41 approaches](../immortal-relief/approaches.jpg), [relic views](../immortal-relief/review-qi.jpg), [register](../immortal-relief/REGISTER.md) and seven embedded reference plates. Look at how often the same rows of small roofs run along a road, how similar the rounded slopes are, and how often a gate or tower stands alone on a cleared hill. Change the ground plan first. If you hide every relic, turn off labels and remove colour, I should still know where I am.

Work from the current saved atlas. Protect all seven lands, 41 region IDs, 54 road connections, 700 site records, existing characters, encounters, secrets, user edits and relic placements. Match regions by ID. The array is grouped by land. Preserve the original, editor controls, references and save-copy workflow. Resolve differences in favour of the current owner-edited file. This is an environment brief. The architecture and difficult approaches below are proposals, not statements about what the current viewer simulates.

## Visual direction for the offline atlas

Preserve the self-contained Three.js and WebGL 2 workflow. Inspect the current renderer and saved edits first. Keep local viewing, picking, search, editing, undo, camera presets, light presets, relic controls and Save copy working offline. Never regenerate over the owner's edits from older data.

### Design from the continent down to the doorstep

- **World and Horizon.** Sculpt distinct mountain chains, basins, coastlines and river systems. Use broad displacement mapping for relief, erosion channels for drainage and ridge masks for exposed stone. Keep whole ranges visible between territories. Show distance through unbroken forests, dunes, open sea or glacial valleys. Hide street furniture at this scale.
- **Flight and Ridge.** Make the approach a sequence of landmarks. Let a ridge hide the capital while a signal tower remains visible. Use atmospheric scattering cues, height fog, cloud shadows and selective volumetric light shafts. Keep a clear survey mode. Distant ranges should separate into layers even with labels off.
- **Rooftop and Street.** Concentrate architectural greebling on load-bearing supports, entrances and sheltered paths. Put a chain brake beside a moving bridge, sluice teeth under a water hall and salt drains in a harbour wall. Model deep cuts and projecting eaves. Use normal maps for fine marks.
- **Hidden and forbidden.** Compose a view from the last safe point, another halfway through the obstacle and one looking back from the discovery. Give each approach a clue that survives with effects disabled. Empty mooring sockets might lead to a lost ferry. Frost-free stones might reveal a warm tunnel under a glacier.

### Materials, weather and light

Use physically based materials where the difference is visible. Give brushed bronze directional anisotropic reflections, polished marble broad soft highlights and silk a grazing sheen. For jade, leaves and thin ice, approximate subsurface scattering with thickness and backlighting. Keep stone solid in backlight. Use Voronoi fracture on impact ruins. Follow grain, bedding or the original direction of the blow elsewhere.

Match the sky, sun, fog and reflections. Use an approved embedded HDRI skybox where available or a procedural sky with a consistent horizon. Keep detail in bright clouds. Reserve HDR bloom for forge openings and qi lights. Keep selection outlines, reference plates and labels clear. Use spray, caustics, shoreline foam and flow maps where water explains a route. Distinguish a rising tide from a river current. Leave per-object motion blur off during inspection and editing.

Choose browser techniques that work offline. For example, try a lit mist mesh before expensive ray marching. Preserve the direction of polished metal grain in the texture if the full anisotropic shader costs too much. Record the approximations. Avoid remote dependencies.

### Keep the plan practical

Use GPU instancing for interchangeable brackets, rails and plants while preserving site IDs and selection. Use distance-based LOD, spatial batching and frustum culling. Give each city its own distant skyline proxy. Remove it cleanly at close range so duplicate roofs never show through.

Return the editable study, comparisons at matching camera positions and lighting, and a list of features still depicted only in concept art. Check load time, saved HTML size, draw calls, triangle count and frame time at World, Flight and Street where measurable. Test an edited place and a relic offset through save and reopen.

## What I want to see

- **World scale.** Lay out drainage, ridges, prevailing weather, uninhabited basins and dangerous country before buildings. Keep the existing connections but let routes bend, disappear into tunnels and change height. Reserve long uninterrupted stretches where the only visible human work might be a distant beacon. Show small tributaries joining large rivers. Trace every impossible waterfall back to its source.
- **Kingdom scale.** Show how the capital depends on its hinterland. Follow one load of tea, ash, fish, rice, water, resin or seed from a village to the capital. Build the relevant lift, gate, mooring, stable or storehouse. Let a frontier borrow one construction habit from the next land. Keep a distinct street pattern on each side.
- **Building scale.** For each capital design a different structural system, civic building, working district, home, religious space and passage into the wild. Give its town a separate commercial role. Give its villages a local resource, seasonal hazard and common shelter. Place additions and repairs where a flood, fire, gust or earlier generation left a mark. Vary spans, roof pitch, foundations and depth. A whole district should never be one house rotated along a spline.
- **Sect scale.** Build the named discipline into an actual working apparatus. Trace a novice’s route from lodging to practice, a master's shortcut and a maintenance route for ordinary workers. Show who repairs the impossible structure. Let the sect claim a spring, shadow, air current or root system that exists only here. Keep some sects low, buried or afloat.
- **Human scale.** At each arrival stage one small scene that explains the terrain without words. A porter clips a load under a bridge. Children lift floorboards before a flood. A bailiff warms a frozen seal. Repeat the logic in nearby homes. Show where people get water, warm themselves, unload a boat and sleep.
- **Immortal scale.** Give each relic a visible consequence in the landscape, an everyday use, a dangerous limit and a place where its influence ends. Carry evidence down to hand height. Let the district under a hovering bell have worn vibration joints, a crack inspection scaffold and a market that goes quiet before the hour.

## Make the hardest places worth reaching

Keep public services reachable. Make the final approaches to optional sect chambers, sanctuaries and forbidden sites genuinely difficult. Start with a landmark seen across the wilderness, give a second clue at the last settlement, then a safe vantage to read the hazard. Show the destination before revealing how to reach it. Let a player retreat, learn and open a useful return route.

Give flight real value. A flier can see a vanished road, inspect a cliff or bypass a physical climb. A sealed room still needs an entrance. Explain a dangerous current through bent trees, torn cloth, surface ripples or debris before a player enters it. Offer an alternate expedition route for people who prefer preparation over precise timing. Pair sound with movement or marks. Pair colour with shape. Provide local ways to study or reproduce a rare tide or light condition. Avoid real-world waiting and arbitrary invisible walls.

In this visual atlas, model the visible evidence, route, safe landing and return connection. Describe any future interactive mechanic separately. Do not claim a camera fly-through proves that a route can be walked.

## Monumental architecture and the rule for every building

I want the seats of kingdoms, sects and great clans to be destinations in their own right. Give them the scale of inhabited mountains, fortress districts, moving harbours and whole valleys. A visitor should be able to get lost inside one, find a street they remember and use it to navigate back out. Keep their populations and food supply credible. Put wilderness between these concentrations of power.

**Every complete building must be individually designed.** This includes homes, gatehouses, sheds, shrines, shops, inns, stables, bridges with inhabited spans and distant settlement buildings. Reuse craft details such as tiles, joints, brackets, latch hardware and stone courses. Never repeat a complete assembly, floor plan or finished façade, even across different lands. Changing scale, colour, orientation, roof ornaments, weathering or the number of windows alone does not create a new building.

### Design at four distances

1. **From another mountain** the seat of power has a silhouette large enough to interrupt the natural skyline or open a void in it. A kingdom controls the horizon, a major sect commands a landform, a great clan occupies a neighbourhood. Choose one dominant mass per view. A low palace can extend deeper than a mountain is high.
2. **From the approach** reveal the building in stages. First its effect on light, wind or water, then a support large enough to shelter houses, then the true entrance. Put a human-sized door, handrail, porter, loaded cart or tree near the largest structural span. Avoid giant furniture and oversized ordinary doors. Size ceremonial openings for the things that actually pass through them.
3. **From the street** make every estate meet the ground differently. Trace the plinth, retaining work, thresholds, rain chains, drains, paving, steps, disabled or injured travellers’ route, loading entrances, waste removal, water supply and shelter. Show the older wall a new street had to go around. Make inhabited rooms visible behind deep openings.
4. **At arm’s length** vary the joinery, shutter direction, eave brackets, tile ends, door pulls, worn floor edge, fastenings, hinge repairs, soot, tool marks, textile weave and places where the weather penetrates. Put wear where feet, hands, wheels, water or qi actually touch. Give each household a possession or repair that tells its history.

### Build institutions people could live in

- **Kingdoms.** Draw a public procession, a service route, a protected journey for rulers and a way ordinary people reach authority. Give the complex a public face, a disputed boundary, kitchens, archives, guard and supply spaces, ceremonial rooms and living quarters. Decide how the government survives the local disaster.
- **Sects.** Build a monumental teaching instrument unique to this discipline. Show where applicants fail their first test, novices eat and sleep, senior disciples practise, teachers receive visitors and the oldest master withdraws. The forbidden room must make structural sense from outside. Make the climb to it reveal something new about the sect’s technique.
- **Clans.** Give an estate the depth of several generations. Show the founding trade, ancestral hall, succession seat, private gardens, workshops, guest route, ordinary family homes, branch households and a family secret. Make rival branches disagree in stone, timber and access. One might maintain a ceremonial front while another controls the only water lift. The clan descriptions below are proposed household roles. Use established family names and sites wherever they exist. Do not overwrite lore or invent new ruling factions by accident.
- **Common districts.** Give two neighbours different plots, occupations, entrances, room depths, structural spans and histories of extension. Make an inn, clinic and granary recognisable with their signs removed. Take every minor building through the same design process, including those seen only from the air. A small fishing shed has just as much right to its own shape as the royal palace.
- **Unbuilt land.** Design the spaces between buildings and beyond them. Vary bedrock, soil, drainage, root exposure, wind direction, slope, ground cover, animal paths, seasonal water, light under the canopy and the horizon beyond it. Keep places of real emptiness. Even neighbouring valleys need a different profile, way through and natural sound. Retain a coherent geological history across their divide.

The following seats, family compounds and local works are original proposals for the existing locations. Integrate them into the named landmarks and neighbourhoods. Where the roles overlap, build connected parts of a single great complex. Preserve the atlas’s original routes and ownership. Do not stamp three extra monuments onto every town square.

## Regional briefs

### 1. The Bronze Marches — Bronze Compact

**The Gorge Parliament at Bellhaven.** Build a capital-sized council complex across both shoulders of the gorge, high above the inhabited arch. Let the two chambers face each other across actual weather. Pack delegates climb wet slate ramps on one side. Bell clans ascend by bronze passenger cages on the other. Between them hangs a roofless voting floor, raised by both winch teams together. Put the treasury in a dry fault behind the western chamber. Carry the whole structure on enormous bronze saddles seated in the cliff, with replacement timbers stacked on maintenance ledges. From the valley it reads as a narrow horizontal cut between two dark masses.

Follow a rain-swollen gorge from fern ledges to wind-scoured saddles. Compress the valley floor until houses must borrow space from the air. Fir struts lean into wet slate, bronze braces turn green under flumes, market awnings drip onto hoist ropes. A long forested watershed separates the bell towns from the tea country. The recurring sound is a cable tightening.

**Travel study.** Bellhaven → Bronze Chime → Chainwall. Let the last market bell fade into wind instruments, then replace music with chain impacts. Show the far gate three times at different heights before the traveller reaches it.

#### The Sundered Monastery • Bellhaven

**Keep** three hanging belfries above a single stone bow. Near Bell Bronze, give the Tollbinders Sect a place to tune bronze by ear with eyes bound. Preserve *The Bell That Stayed Aloft*.

Suspend the bell district from a cracked bronze yoke above the lost nave. One wall has soot-black foundry vaults cut into bedrock. Opposite, thin fir houses descend on stilts beside wet laundry and tea hoists. The arch carries a market on its crown and a tuning gallery inside its hollow belly.

**Tollbinders Sect complex.** An arch the length of a market ward carries three suspended belfries. The largest is hollow enough for a procession to enter the bell through its lip. Stack blind practice cells inside the stone abutments. Hang the master’s platform from a single bronze pin.

**Great clan estate.** Founders’ house. A cliff-sized casting mould forms the ancestral hall. Family galleries occupy the spaces left by its ribs. Bronze doors swing on exposed trunnions. Pour the family tree as a continuous relief down a rain-blackened wall.

**Civic landmark.** A terraced hall for settling tolls leans out of the gorge like a theatre. Its stone seating doubles as a public stair. Leave a gap above the chair where the destroyed crossing once continued.

**Outlying settlements and terrain.** Tuck hamlet hearths beneath discarded bell hoods. Hollow bamboo downpipes feed hanging gardens across a ravine bright with maidenhair ferns. Old casting sand turns the shallows black.

**Difficult approach.** Follow dust jumping on the gallery floor to find which bell still carries the district. Brace it from below to cross the broken nave. A flier sees the crack but must land beneath the arch to reach its clamps. Lower the pilgrim bridge for the return.

#### Bellwind Pass • Bronze Chime

**Keep** a row of roofed wind throats on a knife edge. Near Clapper Inn, give the Wind Readers Sect a place to separate two winds by pitch. Preserve *Bells of the First Retreat*.

Build a border settlement barely two rooms wide along a knife edge. Windward walls are blind slate wedges. Leeward porches become the street. Old armour makes the roof throats sing, each roof tuned to a different saddle.

**Wind Readers Sect complex.** Crown the ridge with gigantic roofed wind throats cast from old armour. Their flared mouths face different saddles. Training floors slide along the bronze tongues until two winds can be heard separately.

**Great clan estate.** Scout families shelter inside a long folded copper mantle pinned into rock. Their clan hall unfolds downhill in storms, turning its entire outer wall into a shield over the muster yard.

**Civic landmark.** The warning exchange is a forest of speaking tubes emerging from one slate drum. A rider can send a message across the pass without dismounting.

**Outlying settlements and terrain.** Nomad tents latch onto the sheltered faces of abandoned horns. Mulberry lofts have narrow pressure vents. Long strips of shed silk reveal invisible eddies above the ridge.

**Difficult approach.** Watch the two ribbons at Clapper Inn. When they point apart, the exposed saddle is unsafe. Match the lower note to a cleft behind the mule stalls and emerge beneath the drifting belfries.

#### The Severed Sky • Chainwall

**Keep** paired pylons carrying a sagging chain across the cut. Near Anchorage, give the Seven Links Sect a place to balance on a swaying iron link. Preserve *Prison of the Ninth Wind*.

Keep a gulf of open air between two rival cliff towns. One side is a vertical stack of rivet shops, the other a long counterweight fortress. The bridge droops so low its middle vanishes in cloud. The sect trains inside hollow links.

**Seven Links Sect complex.** Two narrow towers incline away from one another, held upright by the training chain. Place a full sword academy inside the broadest link. Its court tips slowly under a class of disciples. Iron shoes polish a bright crescent into the floor.

**Great clan estate.** Anchor keepers live in an enormous wedge driven into the cliff. Each generation adds one cantilevered room behind a new locking tooth. A steep diagonal roof catches snapped cables before they enter the nursery.

**Civic landmark.** Build the arsenal as a sheer wall of stacked scabbard-shaped bays. Gate leaves slide vertically into the rock. A single lit slot identifies the armoury still in service.

**Outlying settlements and terrain.** Set the village in the lee of the slack chain. At the mill an overshot wheel winds rope onto drums. Wind scours the ridge bare except for low yellow grasses combed flat.

**Difficult approach.** Read which anchor is under tension by the rain shaking off it. Ride the descending ballast to the blade kiln. Broken links release crosswinds that shove flying travellers toward visible catch nets.

#### Exile’s Crossing • Second Oath

**Keep** a double landing with the empty frames of name boards. Near Drift Timber, give the Unwritten Kin Sect a place to recognise someone after forgetting their face. Preserve *Witnesses in Stone*.

Make one small customs settlement twice, once above a drowned road and once reflected below it. Build roofed oath courts with empty name frames, two jetties facing different water levels and floating dormitories that cannot be tied to either bank.

**Unwritten Kin Sect complex.** Set two colossal empty door frames on opposite shores. Hang the main teaching hall between them like a timber ferry. No two spaces can be seen in the same mirror. Students navigate by familiar gestures.

**Great clan estate.** The oath families build paired courtyards at different flood levels. The lower has bronze floors and no roof, the upper a vast carved roof and no floor. At flood height they form a complete house.

**Civic landmark.** A tribunal built around an enormous blank tablet receives travellers through a sunken stair. Its records are legible only from the water beneath the bench.

**Outlying settlements and terrain.** The frontier post floats on tied tea chests. The estate uses rock shelves as leaf presses. Drowned trees show two distinct rings of old rope scars.

**Difficult approach.** Use a companion’s gesture or an effigy’s pose to pair the two landings. Turn a polished timber shutter to cast moonlight onto the drowned register. The registry keeper lends a mirror on cloudy visits.

#### Pilgrim’s Rest • Resting Crane

**Keep** two inns facing a single road that forks behind them. Near Twin Cot, give the Unchosen Road Sect a place to dream the journey left untaken. Preserve *Crane Rest Sanctuary*.

Two mountain inns share a stable yard. From the road they appear identical. From behind, one has a living cedar thrust through its roof, the other only its enormous stump. The sanctuary spans both roofs like the folded wing of a crane.

**Unchosen Road Sect complex.** Raise a vast sanctuary of overlapping timber wings that shelters both inns. One wing is newly cut, the other centuries old. Disciples practise choosing paths along rafters that meet only from below.

**Great clan estate.** The innkeepers’ great house encloses a cedar at two ages. Its great guest room has two doors with the same carved scratch, but one has been repaired by descendants not yet born.

**Civic landmark.** A monumental stable court stores duplicate cargo in opposite galleries. A central weighbridge compares the two versions of each cart. The road leaves beneath the scales.

**Outlying settlements and terrain.** The mine camp works opposite ends of one ore seam on different days. The village shrine offers food at dawn and collects it the night before. Moss grows only on the earlier road.

**Difficult approach.** The split road returns careless travellers to the same courtyard. Compare axle tracks and the state of the cedar to enter the earlier arrival. Leave a luggage tag in the spare room to mark the correct door.

#### Tea Horse Ridge • Kettle Pass

**Keep** long dark curing sheds beneath striped hill gardens. Near Mule Bell, give the Remembering Leaf Sect a place to brew a path from a pressed leaf. Preserve *Cloud Tea Refuge*.

Striped tea gardens fall away into a gorge. Long black curing barns follow contours beneath fir smoke vents. A zigzag mule town occupies the dry backs of those barns. Steam supports a concealed court whose rafters appear briefly when the air cools.

**Remembering Leaf Sect complex.** Stack dark curing halls beneath a hovering tea court held aloft by their steam. Its lacquer floor is a pressure seal. Apprentices learn to read the curled edges of leaves from a gallery inside the vapour column.

**Great clan estate.** Relay families share a vast zigzag stable sunk into the contour of the mountain. Family houses bridge the stalls. The ancestral meeting room is the landing where two enemy roads once met.

**Civic landmark.** Build a neutral trading lodge with opposing entrances at different heights. An immense tea press lifts its central floor between them. Neither army sees the other arrive.

**Outlying settlements and terrain.** Fishers hang narrow smoke baskets over the weir. Water runs through a ladder of bamboo plugs to the striped gardens. A mule shelter leaves a warm dry rectangle in the mist.

**Difficult approach.** Steep a local tea brick to reveal a relief of the old freight path. Shift drying shutters to condense a walkable line of wet tiles through the steam. A freight cradle serves as the later shortcut.

### 2. Ember Spine — Ash Directorate

**The Furnace Directorate at Vermilion Foundry.** Carve the state complex down into the inner caldera as a colossal negative pyramid. A visitor sees only an immense copper rim until stepping over the lip. Terraces descend through ore levies, furnace licences, public baths and guarded consignment yards to the directors’ cooled black chamber. High above it an adjustable copper iris vents heat. A single channel runs across the floor to each furnace family. The quietest room in the province is directly under the loudest.

Shape the province around a dead dragon vein carrying heat downhill. Put settlements on cooled shelves with empty pumice seas between them. Basalt sheds catch ash on steep black tile. Copper gutters lead to public quench pools. Above the heat line, ore lifts replace roads. Below it, barges pass between coral chimneys. Let one distant smoke column drift across a whole valley.

**Travel study.** Cinderwake → Coal Stair → Long Audience. Carry black basalt grit into the white salt of the neighbouring land. Let a cooled footprint become the loading stage where volcanic porters hand cargo to time clerks.

#### The Nine Cauldron Vault • Vermilion Foundry

**Keep** nine red stacks climbing the inner crater. Near Ashladle, give the Quiet Crucible Sect a place to distil memory from smoke. Preserve *Kiln of the Red Emperor*.

Build inward around a caldera. Nine stacks climb the wall at unequal heights, each fed by its own ore chute. Workers live in cool outer galleries. The sect distils memories in ceramic flues. The summit looks like a crown with a tooth missing.

**Quiet Crucible Sect complex.** Excavate a furnace cathedral inside the caldera wall. Nine red chimney courts feed a shared dome of overlapping copper scales. The master teaches in the one completely cold room. Soot fingerprints mark a concealed stair behind its lining.

**Great clan estate.** Give the nine furnace families an interlocking complex of brick vaults. Each roof bears a different exhaust profile. Their common ancestral table doubles as the stone lintel of the ore entrance, broad enough for three wagons.

**Civic landmark.** A giant stepped casting floor serves as a public assembly. Pouring channels radiate from a glazed speaker’s pit to the guild benches. A curtain of cooled chain mail separates spectators from the heat.

**Outlying settlements and terrain.** Fishing houses grow along cool settling ponds. The weir supplies quenching channels through terracotta valves. Copper salts paint the old waterline turquoise.

**Difficult approach.** Trail condensation against the direction of smoke to find a tenth furnace that never burns. Divert one cooling race and enter through its intake. A wrong valve floods a catch basin where an older firing sequence is visible.

#### The Ashen Meridian • Cinderwake

**Keep** a black spine breaking through a river of fire. Near Coal Lung, give the Marrow Smiths Sect a place to hear pulses through the soles of the feet. Preserve *Spine of the Ash Wyrm*.

The city occupies spaces between the ribs of an ash wyrm. A black vertebral ridge divides a lava channel into fans. Hang smithies low between bones and put sleeping rooms on the quiet basalt shore. Leave the skull several ridges away in open ash country.

**Marrow Smiths Sect complex.** Span the lava on the ash wyrm’s vertebrae. Forge chambers occupy the sockets. A gigantic suspended hammer swings through an open central nave. Silent listeners lie on thin basalt floors below the anvils.

**Great clan estate.** The marrow houses grow like lamellar armour along the cool side of one rib. Curved ceramic plates overlap the family rooms. The smallest plate conceals an ancestral stair polished by bare feet.

**Civic landmark.** A long black bridge of fireproof scales is also the ore weighing office. Each loaded bay physically sinks to align with a different unloading quay.

**Outlying settlements and terrain.** The village bakes food in communal stone boxes. A water mill on a snowmelt tributary drives air bellows through a rock tunnel. Fine grey ash forms ripples like sand against the bone.

**Difficult approach.** Two pulses travel through the bones. Read vibrating ash in shallow bowls or listen through the floor. Follow the weaker pulse beneath the smallest rib to a resonance chamber, then open a cooled roof vent.

#### Coalstar Reef • Black Coral

**Keep** branching black sea walls around boiling tide pools. Near Salt Blister, give the Cold Polyp Sect a place to pass heat between shells. Preserve *Reef of Black Teeth*.

Grow a harbour outward in branching seawalls of black coral. Boiling white surf scours the outer edge. Underneath, dry blue air supports a second village of shell windows and inverted verandas. Chimneys break the surface far away.

**Cold Polyp Sect complex.** Cultivate a cathedral of dark porous branching coral around a blue air chamber. Hot and cold classrooms share a shell-thin wall. White mineral blooms reveal the occupied branches.

**Great clan estate.** The shell divers’ estate is a monumental double valve lying on its side. Carve sheltered family lanes into the hinge and line nursery ceilings with cool wet pearl.

**Civic landmark.** A thermal floodgate spans the reef. Rows of stone pistons rise with boiling water and lift the public pier clear of each surge.

**Outlying settlements and terrain.** Hamlet kitchens share a steam hood. Bamboo grows in cool chimneys above the submerged village. Rust-red crabs gather along the exact boundary between hot and cold pools.

**Difficult approach.** Pass heat between paired shells until a single pool stops steaming. Descend in its hollow siphon. Expelled bubbles reveal a separate lift shaft for the return.

#### Cinder Docks • Charport

**Keep** black awnings stretched over a hook of protected berths. Near Reed Kiln, give the Veiled Moon Sect a place to quench a flame with reflected light. Preserve *Anchors of the Fire Sea*.

Curl a barge city around a tethered ember moon. Build low fireproof wharfs, black sailcloth streets, terraced cisterns and a chain house on each headland. At night their shadows sweep across the harbour like clock hands.

**Veiled Moon Sect complex.** Anchor a colossal crescent of black ceramic mirrors over the bay. A monk on the lower catwalk turns each panel by hand. Dormitories face the cool backs of the mirrors.

**Great clan estate.** The anchor masters hollow a family fortress out of the harbour’s mooring block. Chains pass through bronze-lined corridors beside the dining hall. Every room has an emergency wedge beside its door.

**Civic landmark.** Build a municipal fire station large enough to swallow a burning barge. Its roof opens like a pair of black wings and releases a curtain of cistern water.

**Outlying settlements and terrain.** Fishers repair nets on warm basalt tables. The weir has charred hollow piers for storing fresh water. At low tide a second black shoreline appears.

**Difficult approach.** Aim a moving reflection off the harbour to quench a patch beneath a pier. Board the concealed ash barge before it passes into the chain house. Miss it and take the inspection towpath.

#### Bone Salt Flats • Pale Standard

**Keep** shattered ranks of flag bases between pale grain fields. Near Mended Helm, give the Quiet Banner Sect a place to put a restless formation to sleep. Preserve *Grave of Ten Banners*.

Stretch a farming settlement across a buried battlefield. Low grain sheds lean against old earthen redoubts. Pale crops expose the pattern of vanished regiments. The sect occupies sunken courtyards between fractured flag sockets.

**Quiet Banner Sect complex.** Set the school inside an immense mound shaped by buried armour. Rank after rank of hollow flag sockets admits daylight into an underground field of stone troops. Practice takes place in the gaps.

**Great clan estate.** The veterans’ descendants assemble a clan fortress of overlapping earth berms. Roof fields cross the walls without interruption. The family hall is a shield-lined hollow with a seed store in the boss.

**Civic landmark.** An enormous memorial causeway records the names of the missing in its paving. A raised section lowers to become the public granary ramp after each harvest.

**Outlying settlements and terrain.** Clan cottages share a trench warmed by decomposing straw. Threshing teams work around an unmovable spearhead. Ripples across the crop reveal the shape of a sleeping war beast.

**Difficult approach.** Lay the missing standard flat rather than raising it. Its shadow connects sections of a trench map. Enter a buried command post while the relic draws the other banners upright.

#### Ember Stair • Coal Stair

**Keep** black basalt switchbacks beneath a split volcanic cone. Near Red Sole, give the Cold Obsidian Sect a place to cross a hot stone without drawing its heat. Preserve *Steps of the Volcano Lord*.

Stack black miners’ houses in the lee of a split cone. Enclose roofs in stone baskets against flying slag. A broad stair of giant footprints climbs into the crater, with a much smaller soot-stained escape path between them.

**Cold Obsidian Sect complex.** Climb the inside of a volcanic chimney through nested black crucibles. Each chamber is a cool training vessel suspended above a hotter one. The summit opens like the broken rim of a cup.

**Great clan estate.** The escaped miners’ household is a giant refuge wedged into a lava tube. Hinged obsidian scales latch shut during eruptions. Stone benches fold out from the walls for displaced neighbours.

**Civic landmark.** The public stair passes through a monumental wind scoop. Entire market streets lie inside its ventilated throat, with merchants shutting stalls in sequence when a vent glows.

**Outlying settlements and terrain.** Fishers live beside a cold crater tarn. Weir keepers split water into firebreaks and drinking troughs. Blue-green pioneer plants trace the oldest cooled footprints.

**Difficult approach.** Use the colour and crust of each footprint to judge its heat. Vent a side chimney from a sheltered ledge to reach a refuge inside the conduit. During eruptions the inner passage becomes the safer route.

### 3. The Hundred Tides — Pearl Admiralty

**The Moving Admiralty at Hundred Sails.** Fit the government into a fleet of interlocking palace hulls the size of a harbour district. The pattern opens at ebb so working boats can cross the council floor. At high water the ships lock together around a floating courtyard. The treasury is a sealed hull with no deck entrance. Sailcloth ceilings take the wind instead of resisting it. During a squall the outer ships rotate into a breakwater, revealing a harbour behind the city that a newcomer would never suspect.

Make a drowned coastal range. At high water its ridges are islands. At low water the old valleys become channels through eelgrass and stone fish traps. Build with salt oak, shell lime and rope. Homes have a boat door beneath the street door. A squall should hide the next populated shore while leaving a single navigation light visible.

**Travel study.** Hundred Sails → Glasswater → Seed of Day. Start in noisy surf, lose the swell behind a reef, then show the impossible upward reflection of the orchard before the first floating root comes into sight.

#### The Mortal Shore • Hundred Sails

**Keep** a long comb of wooden piers beneath a leaning beacon. Near Netmend, give the Homeward Tide Sect a place to read the salt line of a departed soul. Preserve *The Returning Fleet*.

Run a tea auction downhill from pack stables to a comb of uneven junk piers. Roof tanks feed narrow fire lanes. A leaning cloud beacon throws its shadow over a fleet sailing one tide ahead of the harbour below.

**Homeward Tide Sect complex.** Launch a monastery like a colossal junk permanently caught on a headland. Keel beams form processional aisles. Its raised stern holds a wind court where salt prints appear on sheets of blue silk. The hull shelters the fishing fleet.

**Great clan estate.** The shipwright compound is a dry dock with stacked family streets in its side walls. Roofs open in opposing fans to let a mast pass. Carve the clan’s history into replacement planks on the floodgate.

**Civic landmark.** A sail-shaped customs roof leans toward the cloud beacon. Three tidal floors serve shallow skiffs, ocean traders and returning sky vessels. A roof market auctions cargo before unloading.

**Outlying settlements and terrain.** Use broken prows as temple porches. Terrace farmers shore their banks with woven hull strips. A strip of pale shell beach records the reach of the missing fleet.

**Difficult approach.** Read the future waterline on the ghost flagship to find the palace cellar at spring ebb. Offer a diver’s route through a cracked courtyard cistern and open a cellar hatch onto the auction floor.

#### Sea of Mirrors • Glasswater

**Keep** a divided mirror lake crossed by a low tiled causeway. Near Still Oar, give the Second Breath Sect a place to hold a conversation through a reflection. Preserve *The Other Lake*.

Two villages face across a lake divided by a low causeway. One builds entirely in dull clay, the other faces every lintel with silvered shell. An underwater audience hall hangs below their shared meeting pavilion.

**Second Breath Sect complex.** Put the upper half of a vast lecture palace on the bank and its lower half under the lake, displaced one courtyard east. The reflection completes the missing architecture. Conversation passes through silver basins.

**Great clan estate.** Mirror polishers occupy a concave cliff estate whose thousands of small windows face one point in the water. Guests enter through a single rough stone slab with no reflection.

**Civic landmark.** The envoy hall rests on a causeway thin enough for boats to pass beneath. The council seating descends into dry chambers under the lake, with one seat facing upward.

**Outlying settlements and terrain.** Miners work a seam of silver sand inside a canvas dome. The earth shrine is visible twice, yet only one reflection shows its altar. Reeds stop along a perfectly straight current.

**Difficult approach.** Angle reed screens to remove a reflection, then converse with the missing shore through the still pool. Walk the reflected causeway to the envoy’s seat. Surface paths remain available.

#### Pearl Archipelago • Mother Pearl

**Keep** a chain of white watch houses on separated green mounds. Near Towline, give the Patient Shell Sect a place to guide a drifting reef without touching it. Preserve *Pearl of the Hollow Tide*.

Set white watch houses on separated green islets. Workshops ride the current on hinged bamboo rafts. The sect cultivates a reef in the shape of a spiral garden whose inner wall is an enormous living shell.

**Patient Shell Sect complex.** Grow a spiralling school around the hinge of a reef that moves every season. Each chamber has a nacre vault and tidal garden. The innermost classroom rises with the sea.

**Great clan estate.** Pearl growers build a chain of domed nurseries, each nested around a warm lagoon. Household bridges telescope as the reefs separate. Carved shell shutters double as rafts.

**Civic landmark.** An ocean quarantine hall straddles a narrow cut. Its immense ivory ribs lift one by one to admit drifting gardens under inspection.

**Outlying settlements and terrain.** Temple keepers set shell lamps in the tide line. Paddy farmers wall sweet water into coral hollows. From high above, broken circles in the reef reveal abandoned farms.

**Difficult approach.** Steer a drifting nursery reef by opening two current gates. Its wake rolls the shell enough to expose the original garden. Above water, the emerging crown indicates the entrance bearing.

#### Heron Sanctuary • Reed Crown

**Keep** a low crown of reed roofs around three heron pools. Near Shallow Reed, give the White Wing Sect a place to hear a dead voice through a wing beat. Preserve *Roost of the Sky Herons*.

Keep roofs low enough for herons to skim. Three reed pools have different depths, nesting patterns and sounds. Long halls sit on detachable keels. A migrating shrine leaves a conspicuous vacant berth among the homes.

**White Wing Sect complex.** Bind a trio of immense buoyant reed roofs to the backs of shrine barges. Their highest ridges have landing combs for divine herons. The sect hall separates into chapels before migration.

**Great clan estate.** Marsh pilots inherit a stilt palace whose legs are also sounding pipes. Low oval doors keep the air still. A listening room below the floor catches the beating of distant wings.

**Civic landmark.** A rescue house bridges the three pools. Launch ramps radiate from a dry centre where families leave the names of people who have yet to return.

**Outlying settlements and terrain.** The outpost walks on four hinged poles as water levels shift. Tea bushes grow on high peat rafts. White feathers catch in the tips of the reeds before rain.

**Difficult approach.** Use the wake beneath beating wings to locate the submerged keel recording living names. Ride a departing shrine for a high approach or pole through reed tunnels to its mooring.

#### Hollow Rapids • Deep Ferry

**Keep** a half-submerged gate and paired lantern banks. Near Wake Light, give the Backward Oar Sect a place to row across a current of memories. Preserve *Lanterns of the Unborn*.

Make the river double back through a drowned ceremonial gate. One bank holds funeral kitchens and lantern makers. On the other, empty guest rooms look out over identical lanterns moving upstream. Boathouses hang from taut chains.

**Backward Oar Sect complex.** Construct a ferry monastery the size of a city ward, held against a reversed current by a single axle. The nave turns while the outer sleeping cabins stay still. Oars reach through openings in the prayer floor.

**Great clan estate.** The funeral families’ residence is an immense covered pier built from retired boats placed end to end. Their names survive under layers of salt varnish. Each cabin has a door to the water.

**Civic landmark.** The gate of fares sinks through three levels of public waiting rooms. A small bronze ticket window survives at the height of a child’s hand.

**Outlying settlements and terrain.** Miners lower lamps into riverbank coal pits. The earth shrine carries a roof of upturned oars. Pairs of stranded branches point in opposite directions on the same bank.

**Difficult approach.** Follow the only lantern whose reflection travels with the boat. A child’s fare opens the forgotten crossing. A missed turn delivers the traveller to an unclaimed baggage pier with a clue.

#### Sunken Treasury • Mint Below

**Keep** a roofless stair of vaults descending to deep water. Near Coin Hook, give the Drowned Key Sect a place to hear a lock through a submerged coin. Preserve *Treasury of the Deep*.

Cut a royal mint down through sea cliffs. Roofless vaults descend past the tide mark. Divers hammer coins on platforms raised by trapped air. Seen from above the exposed stair looks like a set of scales.

**Drowned Key Sect complex.** Sink a monastery of monumental key-shaped shafts beneath the mint. Each shaft widens into a dry hall at the bottom. Disciples learn to navigate the maze by pressure on their ears.

**Great clan estate.** The coin cutters’ stronghold hangs beneath an annular bronze die. Hoists raise clan chambers to the work floor. A seam of worn coins set edgewise leads to the oldest vault.

**Civic landmark.** A monumental stepped treasury rises from the sea one public counter at a time. Its roof is absent. Waterfalls between counters reveal the current depth of the lower doors.

**Outlying settlements and terrain.** Build hamlet roofs from square sheets punched full of coin holes over waterproof sailcloth. A bamboo grove anchors the divers’ rope works. Coin-green algae mark the submerged stair.

**Difficult approach.** Use a worn coin’s uneven rim to identify one of many identical doors by its impression in salt. Calling in the underwater debt raises the lower treasury and exposes a dry exit.

### 4. Verdant Mandate — Jade Regency

**The Palace of Two Rivers at Jade Capital.** Make the whole delta the palace approach. The western arm brings petitioners past flooded garden walls. The eastern arm carries officials below private cedar verandas. At their meeting point two long ranges of dynastic roofs climb over each other like overlapping pages. Preserve the existing Palace of Ascending Jade as the culmination. Beneath the highest audience room a huge, perfectly level water table shows every district’s allocation. Alter one weir and a miniature street drains before the court.

Give the water a continuous journey from protected cloud forest through hamlets, paddies, mill towns, city locks and an immense uninhabited reed delta. White courtyard walls double as flood gauges. Cedar galleries cross public canals. A tiny change in water height should alter which doors, docks and staircases matter. Preserve broad silences between harvest districts.

**Travel study.** Jade Capital → Green Measure → Rainweir. Follow a grain barge upstream through increasingly narrow locks until the towpath climbs onto the rim of the headrace. Show precisely where ordinary gravity fails.

#### The Jade Court • Jade Capital

**Keep** a tall petition hall between two river arms and stepped gardens. Near Brush Landing, give the Living Seal Sect a place to graft a written oath onto jade. Preserve *Palace of Ascending Jade*.

Build two unequal cities between branches of one river. Petitioners queue along shaded canal arcades below abandoned dynastic roofs. The occupied hall stands alone above terraced public gardens. Clerks grow jade seals on espalier frames beside the locks.

**Living Seal Sect complex.** Build a palace of upright jade seal stones, each block hollowed into classrooms with an open court at its top. Lattice bridges press shadows like stamps onto the river. The highest seal is still being carved.

**Great clan estate.** A line of silk magistrates occupies an enormous weaving hall. Moving screens of raw silk divide households. Loom weights descend through a central light well into a canal where the youngest branch receives petitions.

**Civic landmark.** Build a double-fronted court astride both river arms. Wet documents arrive underneath. Dry galleries narrow upward until only one official fits through the door to the ruling chamber.

**Outlying settlements and terrain.** Nomads shelter under detachable silk roofs on the high winter bank. Mulberry houses open onto leaf lofts with tiny vents. Silkworm trays cast moving grids across white walls.

**Difficult approach.** Trace a rejected petition by its seal through the garden drains. Adjust the sluice serving the matching dynasty to expose an orchard under the public paths. Its service lift exits beside the bazaar.

#### The Cloud Prefecture • Rainweir

**Keep** a descending comb of gold ponds fed by one headrace. Near Three Sheaves, give the Wandering Rain Sect a place to split a single droplet without losing either half. Preserve *Harvest of Heaven*.

Cover a mountainside in descending gold paddies. A single headrace feeds water wheels set into houses. Fine streams of rain rise from the oldest terraces to an upside-down nursery in the cloud layer.

**Wandering Rain Sect complex.** A mountainside of rain collectors forms a descending hall with no continuous roof. Each upturned eave feeds a single suspended drop at the centre. The upper meditation chambers have open floors over rising rain.

**Great clan estate.** The water stewards’ residence coils around the axle of an immense wheel. Families inherit spokes, with private staircases running inside each hollow timber. Kitchen balconies catch warm mist.

**Civic landmark.** A weather exchange cantilevers over the headrace. Public bids are weighed in basins suspended beneath the galleries. The roofline resembles a long descending series of open hands.

**Outlying settlements and terrain.** The outpost stands on adjustable stone feet above flood debris. Tea workers dry leaves on retractable cedar trays. Row after row of paddies reflects a different portion of the sky.

**Difficult approach.** Split a droplet between two measuring flumes. Equal flow reverses the upper wheel and carries the player through the cloud floor. During drought its exposed paddles already form a ladder.

#### Orchard of First Light • First Bloom

**Keep** east-facing gardens with a deep notch for the rising sun. Near Apricot Span, give the Borrowed Dawn Sect a place to store one dawn in fruit skin. Preserve *The Peach Reliquary*.

Lay out orchards like a folding fan around a notch in the eastern wall. White packing courts catch the first light. The dark backs of the towers carry frost gardens even in summer. Blossoms from the lost spring drift uphill.

**Borrowed Dawn Sect complex.** Turn the orchard wall itself into a giant sunrise instrument. An east-facing incision divides a deep warm amphitheatre from a frost-white conservatory. Paper fruit sleeves slowly fill with light.

**Great clan estate.** The graft keepers live in a vast hollow trellis woven around several generations of trees. Door frames widen every spring. Old pruning scars form the clan record.

**Civic landmark.** A dawn exchange opens under an enormous ribbed glass canopy. Frost on the underside melts in a sequence that assigns each grower a trading hour.

**Outlying settlements and terrain.** Nomads sleep beneath unfolding orchard ladders. Mulberry homes have glazed winter dormers facing away from sunrise. Apricot petals collect along the shadow boundary.

**Difficult approach.** Carry dawn in apricot skin around the sunless side of the wall and see the second sun beneath the ice. Reflected light from Apricot Span lets late arrivals repeat the effect.

#### Kiln River • Glazeford

**Keep** a blue ford splitting into stairways of kiln sheds. Near Sagger Hill, give the Clear Flame Sect a place to separate molten glaze from moving water. Preserve *Celadon Needle*.

Grow the city on the old glass beds of a fired river. Workshops climb both banks in curved steps. Blue translucent paving traps air and scraps of song. The shadow of the needle leaves a razor-sharp change from soft clay to porcelain.

**Clear Flame Sect complex.** Fire a single vast translucent kiln shell across the ford. Apprentices learn on the cool tiled apron. Masters step through glowing seams into dry cells encased in moving glass.

**Great clan estate.** The potter clan inhabits a terraced city of enormous discarded kiln cases. Rounded outer walls protect delicate blue porcelain interiors. Generations repair cracks with black glaze.

**Civic landmark.** Make the civic bridge a hollow resonator. A thousand vents in the parapet release air from the glass bed below. At flood height it sings a warning.

**Outlying settlements and terrain.** Hamlet houses sit on old firing shelves. Bamboo stems carry cold water under the hot ford. Discarded bowls form patches of blue gravel in the shallows.

**Difficult approach.** Read the advancing edge in the changing shine. Separate a thread of water from the glaze and follow the trapped bubbles to a listening vault. A potter’s service alley skirts the hardening streets.

#### Ten Thousand Fields • Green Measure

**Keep** an enormous stepped granary above quilted paddy banks. Near Husk End, give the Generous Soil Sect a place to return a season of growth to exhausted earth. Preserve *Ladder of the Grain Saints*.

Make one colossal stepped granary the skyline. Floodable markets occupy its lowest arches, dry neighbourhoods its middle ledges. Ancestral storehouses stand above the highest known flood. Tiny field hamlets disappear into miles of checkered banks.

**Generous Soil Sect complex.** Raise an enormous teaching barn on a stair of grassed retaining walls. Each class restores one exhausted terrace. The highest roof is a seed meadow that flowers out of season.

**Great clan estate.** Grain stewards live inside the buttresses of a colossal communal silo. Kitchens face a low communal threshing court. The family shrine preserves empty bowls rather than harvest trophies.

**Civic landmark.** A ration hall stretches horizontally across a whole floodplain on narrow piers. Public scales hang above boats. Broad shutters become unloading platforms during harvest.

**Outlying settlements and terrain.** Build the village on old levee crowns. The mill uses a chain of small scoop wheels beneath one continuous boardwalk. Darker squares of grain reveal the buried estate boundary.

**Difficult approach.** Restore soil along a barren strip to reveal the buried estate wall. Its seed chamber preserves an earlier season. Keep the ancestors’ famine reserve sealed except when the existing lore permits it.

#### Rain Bell Valley • Mist Accord

**Keep** a ring of split rock enclosing a mist well. Near Whisper Gate, give the Kept Promise Sect a place to turn an echo into a binding vow. Preserve *The Sealed Breath*.

Build a council garden inside the stone ring of an old duelling pit. Rival schools use opposite halves of a divided roof. One half carries bells, the other deep felt baffles. Three anchor chains disappear into a well of mist.

**Kept Promise Sect complex.** Excavate a colossal whisper chamber beneath the council garden. Opposing walls are finished in polished stone and deep moss. The training galleries follow the curves of a returning echo.

**Great clan estate.** The truce clan builds an inhabited clasp across split bedrock. The two houses never touch. Their joint ancestor hall rides a sliding stone tongue in the gap.

**Civic landmark.** Roof the old duelling pit with overlapping felt sails. An empty third dais has a narrow passage only visible through the mist well. Bolt holes reveal the shape of the missing seat.

**Outlying settlements and terrain.** Temple kitchens keep silent by using wooden latches. Paddy walls carry rows of water bowls that ripple in procession. A belt of damp trees muffles the road.

**Difficult approach.** Return an echo to the empty third seat using movable screens. Show its path as ripples in the mist. The well opens below the floor to a gallery of withdrawn promises.

### 5. The Gilded West — Sun Wells Confederacy

**The Confederacy of Wells at Dawn of Brass.** Give each allied oasis its own deep court cut at a different angle into the buried avenue. From a distance the capital appears to be a field of giant fluted vents under the broken sun. Descend through a succession of cooler, darker spaces until all the wells join one subterranean assembly lake. Each delegation arrives on the water it contributes. A dry court still has a seat, reached by a worn footpath along the lowest retaining wall.

Make the desert a record of an absent sea. Salt shoals, stranded reefs and buried channels explain the caravan roads. Show habitation from a distance through shade cloth and wind towers. Most rooms descend below street level. Build thick ochre brick walls, acacia lintels, brass light wells and underground water courts. Let dunes bury yesterday’s shortest route.

**Travel study.** Dawn of Brass → Mint Below → Long Audience. Show an ancient shoreline becoming navigable as the trail enters the Hundred Tides, then leave tide marks on the palace gates as it returns to the desert. Keep the existing cross-land journey.

#### The Golden Wastes • Dawn of Brass

**Keep** a broken solar hoop over a sunken avenue and sheltered pools. Near Tinshade, give the Solar Measure Sect a place to read the length of a buried shadow. Preserve *The Sun Eater*.

Sink the old trading avenue beneath dune level. The surviving city occupies the shady sides of descending well courts. Wind-catchers emerge from sand far from their rooms. A broken brass corona moves its shadow across roofs marked with years of lost daylight.

**Solar Measure Sect complex.** Place the entire sect inside the broken arc of a solar dial. Students climb the hollow rim past slits cut to catch different seasons. The inner brass face projects a moving stripe across miles of dunes.

**Great clan estate.** Well keepers occupy a deeply sunken honeycomb of octagonal rooms. Lofty wind scoops are the only roofs visible. Each marriage opens a new connecting arch around a communal blue reservoir.

**Civic landmark.** Build an audience avenue under a single monumental sloping slab. Light reaches the ruler through a pinhole above the throne. Its underside carries a map of vanished wells in beaten brass.

**Outlying settlements and terrain.** Sink hamlet entrances behind sand baffles. The bamboo grove grows inside a collapsed cistern with woven shades above it. Dune crests show fragments of older tiled roofs.

**Difficult approach.** Reconstruct the missing minute by matching two caravan shadows. The second gate appears below the street. A brass model in the shade arcade lets travellers solve it outside noon.

#### Salt Caravan • White Mile

**Keep** a silver fan of drying pans below a square shade tower. Near Chalk Tent, give the Crystal Letters Sect a place to read a voice trapped in mineral layers. Preserve *Salt Mirror*.

Build a long, narrow postal settlement on raised salt dikes. Silver evaporating pans spread from one square shade tower. Messages lie in mineral strata instead of filing cabinets. Pale cliffs hide the contours of the former ocean floor.

**Crystal Letters Sect complex.** Stand a monumental book of translucent salt slabs upright on the dry seabed. Each page encloses a narrow reading stair. Wind through the mineral laminations whispers fragments of the old postal route.

**Great clan estate.** The translator clan encloses its village inside the hollow base of a square shade tower. Thick walls hold cooled bedrooms and tiny letter slots, each cut to suit one family script.

**Civic landmark.** The post exchange projects over brine pans on an immense white salt fan. Winding shade corridors keep the dispatch runners below the evaporating surface.

**Outlying settlements and terrain.** Roof the clan village with overlapping mail boards. The threshing ground uses shadows cast by the tower as dividing lines. Tiny brine pools preserve colours absent from the dry salt.

**Difficult approach.** Look through the salt mirror from successive roof slots. Where the ancient coastline intersects today’s dike, a buried spring keeper has left a forecast in salt. Rinse a safe path through the crust.

#### Amber Oasis • Honeyglass

**Keep** amber retaining walls around descending well courts. Near Bee Camp, give the Slow Thaw Sect a place to release a living breath from ancient resin. Preserve *Amber Prison*.

Descend through honey-coloured retaining walls into a reservoir city preserved in resin. Habitable rooms are cut between intact ancient streets. A vertical prison holds a winged insect large enough to shade the lowest court.

**Slow Thaw Sect complex.** Carve the school as a descending helix inside the preserved resin city. Its warm side shelters a thawing street while its cold side holds a perfect ancient doorway, shop awning and suspended rain.

**Great clan estate.** The reservoir clan occupies an immense inverted stepwell. Rooms project inward from the retaining wall. Copper pipes engraved with marriage lines join households that share a water right.

**Civic landmark.** A translucent dam doubles as a civic museum. Walk its hollow crest to inspect the giant insect through successive amber lenses. Sluice bells ring when its wing moves.

**Outlying settlements and terrain.** The outpost sits inside a transparent prehistory of tangled reeds. Tea grows in humid courts below the brine line. Resin fragments glow like windows among the dry stones.

**Difficult approach.** Follow hairline ripples from the trapped wing to an engineer’s sluice. Warm only its frozen hinge. The thousand-year wing beat explains the damage but never requires a thousand-year wait.

#### Swordglass Canyon • Bladeglint

**Keep** offset watch galleries looking across a polished cleft. Near Scabbard Rest, give the Late Edge Sect a place to dodge a strike made yesterday. Preserve *The Sword That Divided Noon*.

Separate two caravan streets by a polished cut. Offset watch galleries let duellists see the opposite road one heartbeat early. Keep every window angled away from the reflected midday glare. Training rooms are long thin slots in the canyon wall.

**Late Edge Sect complex.** Set two vast blade-thin galleries on opposing shelves, offset by exactly one window. Steel practice floors flex across empty air. A master can watch tomorrow’s first strike in a polished wall.

**Great clan estate.** The scabbard clan cuts its residence deep into a single tapering stone sleeve. An enormous sliding entrance protects a procession of narrow, unexpectedly intimate gardens.

**Civic landmark.** Build a duelling court with seating facing the reflected event across the canyon. The chief witness sits in the sole recess from which both instants are visible.

**Outlying settlements and terrain.** The village keeps awnings edge-on to the glare. At the water mill a second wheel turns only in reflection. Thin bands of melted sand form glass flutes under the road.

**Difficult approach.** Watch a pennant change direction in the reflection before it moves overhead. Step into the shadowless corner on the earlier beat to revisit the opening of the duel. A shaded spectator route teaches the timing.

#### The Throne of Ages • Long Audience

**Keep** three overlapping palace platforms with mismatched gates. Near Paper Ford, give the Three Winters Sect a place to hold a moment in folded paper. Preserve *Court of a Thousand Kneelings*.

Layer three palace platforms over seven buried capitals. Gates overlap yet disagree about the height of the street. Staircases disappear into ceilings. Archivists live in folded-paper annexes beside a shallow pool reflecting the earliest court.

**Three Winters Sect complex.** Construct a mountain of folded archive roofs, each the corner of a different century. Disciples live along the folds. The master’s balcony overlooks the same square in three winters, each with a different skyline.

**Great clan estate.** The audience clan houses its ancestors in nested courtyards one storey below their descendants. Walk down through seven styles of stonework to the family hearth. Each threshold is worn on a different side.

**Civic landmark.** Make the public palace a three-level stack of offset terraces. Each has its own monumental gate and ceremonial approach. All three cast a single throne-shaped shadow on the buried city.

**Outlying settlements and terrain.** Run the clan village through the service arches of the earliest platform. Thresh different harvests on adjacent strips of stone where winter and summer touch. Grain dust hangs motionless at the seam.

**Difficult approach.** Fold a moment into a document at Paper Ford. Open it at the matching threshold to follow a servant corridor into the same room centuries earlier. A leaning pillar marks the present-day exit.

#### Autumn Palace • Russet Palace

**Keep** a red avenue ending abruptly at a sunken throne. Near Russet Well, give the Turning Leaf Sect a place to delay the fall of a single leaf. Preserve *Throne of Dry Rain*.

Follow a magnificent red avenue to a dry depression where the throne has sunk. Surround it with irrigated autumn courtyards shrinking toward the last well. Empty river channels still carry waves of sand at a royal summons.

**Turning Leaf Sect complex.** Grow an immense red-leafed cloister in the dry bowl beneath the throne. Roof tiles are hinged like leaves to funnel the faintest dew onto an ancient root. Bare rafters mark the waterless years.

**Great clan estate.** The successor’s house is a labyrinth of narrow red walls surrounding a single deeply shaded room. From above the walls trace the branches of a vanished river. Underground, one root breaches the throne foundation.

**Civic landmark.** Turn the abandoned royal avenue into a gigantic dry canal of carved steps. Petitioners occupy galleries above the moving sand. The palace entrance is permanently half buried.

**Outlying settlements and terrain.** Temple keepers sweep sand away from a single wet stone. Rice terraces descend into a garden so deep the noon sun only reaches one paddy. Bronze fish mark obsolete river depths.

**Difficult approach.** Read the direction of the sand waves from paired balconies. Enter the dry channel after the crest and follow one living root below the successor’s room. A gardener’s valve opens the return.

### 6. Crown of Winter — Winter Banner

**The Winter Banner’s Walking Court.** Divide the seasonal government between Velvet Antler and Gatewatch City. At the summer seat, an immense ridgepole rests across two forested shoulders above an unobstructed herd route. In winter the state travels with its portable felt inner halls. At Gatewatch, dock those halls into a black granite storm keep shaped like a snowplough. Leave visible empty sockets at the inactive seat. A traveller should deduce where the court has gone from sled marks, stripped rafters and hearth smoke.

Start in sheltered pine valleys. Follow animal migration paths through the forest line to blue ice, then climb above the storms. Granite plinths shed avalanche debris, dark pine galleries span drifts, felt vestibules conserve heat. Roof vents reveal inhabited rooms in a whiteout. Keep the glacial interior empty enough for a moving herd to be a landmark.

**Travel study.** Velvet Antler → Ivory Hoof → Seed of Day. Let branch shadows become ribs in snow and then roots against the sky. Give each transition a sheltered lookout with a clear view of the next crossing.

#### The King’s Hunting Ground • Velvet Antler

**Keep** a forked canopy court above an open migration lane. Near Fawn Crossing, give the Borrowed Call Sect a place to echo a creature without frightening it. Preserve *Antler Heaven*.

Spread hunting lodges along the forks of an ancient canopy without obstructing the migration valley. Felt screens mute the court. Root bridges climb into open sky where a second herd crosses above the first.

**Borrowed Call Sect complex.** Raise an enormous hollow antler canopy from two rocky knolls. Leave the entire migration corridor open below. Galleries divide into acoustic chambers tuned to different calls. Floorboards are cushioned with felt.

**Great clan estate.** The royal trackers’ home has no ground entrance. Hang its family lodges beneath a vast sloping roof of pine shakes. Lift visitors through a circular hatch concealed by woven lichen.

**Civic landmark.** Build a hunting court with an empty centre wide enough for a herd. The ruler sits at treetop level behind rotating bark screens. A lower court of salt pillars belongs to the animals.

**Outlying settlements and terrain.** Fishers roof their smokehouses with shed antlers. Weir keepers cut shallow pools for calves. A long dark lane of trampled needles shows the winter migration even in summer.

**Difficult approach.** Mimic a harmless animal call or use the lodge’s reed decoy. The herd moves off a salt lick and exposes a blind from which the second hunt is visible overhead.

#### Antler Wood • Forked Bough

**Keep** two high branch forts divided by a wide animal path. Near Deer Step, give the Scentless Guard Sect a place to walk through a herd without turning a head. Preserve *The Divided Canopy*.

Keep the ruined parade ground conspicuously empty. Two tree forts share a root but have grown different defences, one a woven screen of spruce, the other a cantilevered timber cage. Snow turns gold along wounded roots.

**Scentless Guard Sect complex.** Grow two enormous ramparts through living boughs. The school’s practice corridor spirals outside the trunks so students can learn to move upwind without disturbing the winter herd.

**Great clan estate.** The former garrison families build an elongated timber beehive beneath the roots. Each chamber has a bark door and a snow chimney. Their armour hangs upside down to catch falling sap.

**Civic landmark.** A dismantled parade hall stands vertically as a watch screen. Its floorboards have become giant shutters revealing the width of the migration lane.

**Outlying settlements and terrain.** Nomads lash felt shelters between sleds. Mulberry growers train low branches into snow fences. A line of empty boot sockets survives in the buried parade stones.

**Difficult approach.** Move downwind through a herd using drifting powder and the guards’ scented streamers. Follow exposed parade stones into the winter den. The canopy offers a longer observation route.

#### White Stag Ridge • Ivory Hoof

**Keep** an ivory rib vault emerging from a blue glacier. Near Blue Wick, give the Glacier Track Sect a place to remember the footprint of a vanished animal. Preserve *The Dragon’s Second Spine*.

Let ivory arches emerge from the ice at intervals. Fit blue-lamped lodges between them and hang covered supply galleries from the ribs. A second buried skeleton answers every vibration beneath the glacier.

**Glacier Track Sect complex.** Suspend an academy of ice lenses in the intervals between the exposed ribs. Its longest classroom follows a vein of trapped blue air. Different lessons appear as the ice shifts over bone.

**Great clan estate.** The guides’ clan estate slides on broad ivory runners beneath the sternum. Wool partitions open into an enormous infirmary. Every bed has a listening peg touching the glacier.

**Civic landmark.** An immense rib vault shelters the public thaw station. Steam pours through drilled bone and condenses on a copper web. Meltwater carries the second skeleton’s pulse into public basins.

**Outlying settlements and terrain.** Nomad tents have branching bone masts. The sheltered mulberry hamlet grows leaves under oiled hide skylights. Deep snow briefly lifts in a long line when the hidden spine moves.

**Difficult approach.** Trace the delay between paired pulses using rings in hot spring pools. A warm opening under the sternum leads into the glacier. Vent steam through a guide’s shaft to mark the hidden trail from above.

#### The Ascension Gate • Gatewatch City

**Keep** stepped lightning rods flanking a broken sky gate. Near Sleet Post, give the Thunder Witness Sect a place to stand between two grounded rods. Preserve *Winter Verdict*.

Build a city of insulated granite courts on either side of a broken ascension stair. Giant blades predate the glacier. Lightning follows their hilts into rods along the petition galleries, leaving branching glass in the snow.

**Thunder Witness Sect complex.** Raise a storm basilica between blade hilts embedded in blue ice. Its steep roofs descend in staggered forks to grounding pits. Insulating porcelain collars as large as houses separate the prayer decks from the frame.

**Great clan estate.** Witness families occupy a granite bastion with five nested airlocks, a felt-lined oath room and a family gallery of fused glass masks. Its huge split door opens along the trace of the oldest strike.

**Civic landmark.** The tribunal faces the broken gate across a snow court. Carve the whole public gallery into the fallen lintel. Separate the waiting crowds with amber resin screens that catch each flash.

**Outlying settlements and terrain.** Miners sink their bunkrooms into old lightning craters. The earth shrine stands in a pocket of thawed soil under a grounded blade. Branching black scars race across pale snow.

**Difficult approach.** Use two grounded rods to shelter a second claimant or a witness effigy. The hollow gate pier admits the second arrival. A sheltered viewing bay makes the order visible before the first attempt.

#### Thunder Customs • Storm Writ

**Keep** a zigzag lightning fence above a roofed inspection lane. Near Quill Gate, give the Storm Keepers Sect a place to contain lightning inside fresh ink. Preserve *Thunder Tribunal*.

Place a customs station inside an avalanche trench. A sawtooth line of lightning blades protects a roofed inspection lane. Heated ink channels carry judgments from scriptoriums to the metal fence. Steam escapes through carved eaves.

**Storm Keepers Sect complex.** Arrange a zigzag college of enormous lightning tablets above the border trench. Ink channels cut entirely through the stone, casting enormous strokes across the snow. Teach inside insulated brush-shaped galleries.

**Great clan estate.** Customs families occupy a deep archive of upright slate leaves. Heated timber drawers pull out as sleeping rooms. A hooked glass awning shelters the only public stair.

**Civic landmark.** A suspended verdict chamber travels along the lightning fence, stopping above the desk responsible for each case. Steel combs beneath its floor shed charge into the ground.

**Outlying settlements and terrain.** Homes huddle around a heated ink gutter. A mill crushes pigments between alternating ice and stone wheels. Black splashes mark the downwind snow.

**Difficult approach.** Collect the reversed wording of a verdict in storm ink. Follow the newly warm channel beneath the seal room to the original nest. A charged writing desk can replay the stroke.

#### Rainmaker Steps • Cloud Ladder

**Keep** a pale stair disappearing into a hanging headwater. Near Heel Spring, give the Nine Footsteps Sect a place to raise a spring with a single step. Preserve *The Last Ascent*.

A procession of enclosed bathhouses rises to a waterfall pouring from a suspended lake. Each public step calls up a spring. A parallel staircase stitched into the dry cliff is almost invisible from the valley.

**Nine Footsteps Sect complex.** Build nine colossal spring chambers, each holding the weight of the next on a column of water. The topmost hall hangs from the underside of the lake. Its roof is the lake bed, crossed by fish shadows.

**Great clan estate.** The spring clan inhabits a sweeping stepped façade carved behind the falling water. Deep granite funnels send daylight into dry family rooms. A narrow bronze ladder leads to the ancestral source.

**Civic landmark.** A public bath court spans two cliffs in a suspended stone trough. Its overflow feeds the lower roofs through a cascade of carved heels.

**Outlying settlements and terrain.** Give the clan village waterproof shutters that double as gutters. Enclose the threshing floor in a swirling warm updraft. Frost forms a white border where the spray stops.

**Difficult approach.** Count backward from the seventh mist step by watching weathered carvings become newly cut. Leave the water stair at that seam to reach the true dry trial. Old pilgrims have worn a safe descent into the rock.

### 7. The Broken Firmament — Court of the Last Meridian

**The Court of the Last Meridian at Seed of Day.** Place the seat below the arrival island. From above, seven widely separated garden courts look modest. From below, their roots form the pillars of one colossal inverted palace with a clear view through its centre to the stars. The audience rises from the lowest point in baskets past galleries of gifts from vanished worlds. Mica panels bend dawn down to the lowest chamber. Keep the approach to Last Lantern empty so the scale of the final silence surpasses even this palace.

Design from underneath as carefully as from above. Folded horizons reveal islands at different depths. Place workshops in sheltered rock hollows, mica sails across gaps and lift baskets on woven root cables. Make altitude legible through passing cloud decks and changing shadows. The farthest sites grow quieter and visually simpler.

**Travel study.** Seed of Day → Dark Meridian → Last Lantern. Preserve this final single approach. The player first sees the spire upside down through the telescope, then as a tiny interruption in the cloud line. Let stray buildings disappear before the final crossing.

#### The Void Margin • Inkless

**Keep** a starless cleft crossed by a chalk aqueduct. Near Blank Post, give the Unmarked Sky Sect a place to navigate by shadows at noon. Preserve *The Unwritten Moon*.

Separate a town of survey tents and chalk workshops across a starless void. A thin white aqueduct is the only continuous line. Houses carry pictograms because the moon’s shadow erases names. A tollhouse survives only on the underside.

**Unmarked Sky Sect complex.** Cut the outlines of an enormous temple into opposing faces of a chalk chasm. Only their overlapping shadows complete the halls. Bridges of powdered stone hold still below the eaves. The library faces inward and has no written titles.

**Great clan estate.** The survey clan builds a hollow rectangular frame high enough to enclose the whole clan village. Movable partitions hang from its top beam. In place of a crest each family preserves the exact gap left by a missing panel.

**Civic landmark.** A border registry wraps the void in an open horseshoe. Its floor is a relief map read with bare feet. Blank tablets stand edge-on to the road and cast their inscriptions on the walls.

**Outlying settlements and terrain.** The threshing floor is a black disk. White chaff falls sideways into hanging nets. Cut shallow grooves across the chalk plain where obsolete borders still drain rain.

**Difficult approach.** Navigate by cast shadows across the drifting stone field. Tip a survey mirror toward the bridge belly to find the lost booth. Keep real player names and save data untouched.

#### The Origin • Seed of Day

**Keep** one floating orchard held by a stair of roots. Near Loam Bell, give the Falling Seed Sect a place to grow a root upwards against gravity. Preserve *The First Orchard*.

Create an arrival settlement in the roots of a floating orchard. Seed sorting floors hang below homes. Roots grow upward to stitch new land together. Fruit rises into the stars. Inverted blossoms are visible only from below.

**Falling Seed Sect complex.** Grow a monastery downward from an orchard island. The main chamber is a hollow seedpod with a spiral root auditorium. At its base, clear sap forms an enormous lens over the first ground below.

**Great clan estate.** Seed retainers cultivate a different living room on each graft of a huge espalier. A family kitchen rides a thickening branch. The oldest dead graft is a chapel lit by beetles.

**Civic landmark.** A customs porch of seven interwoven roots collects new arrivals. Its colonnade continues below the soil as a shelter for those who fall through. Route baggage along a separate vine rail.

**Outlying settlements and terrain.** A suspended mine camp collects mineral nodules from exposed roots. The earth shrine protects a single fistful of ordinary soil. Pollen rises in slow columns through the night.

**Difficult approach.** Train a root toward its own upward shadow, then walk around the curve onto the lower orchard. A flier can inspect the underside early and find the graft point from outside.

#### The Unspoken Name • Last Lantern

**Keep** a solitary white needle with a dark spiral stair. Near Thread Rest, give the Wordless Wick Sect a place to carry a flame through a silent gale. Preserve *Wick of the North*.

Leave the final headland almost bare. The last occupied inn is low and warm. Beyond it, one dark stair coils around a white needle above an ocean of cloud. A single wick still guides ships to a drowned continent.

**Wordless Wick Sect complex.** Make the entire white needle a chimney for one sheltered flame. The spiral outside is open to the gale. Inside, hundreds of ceramic baffles create a completely still chamber and a stair only visible in sideways light.

**Great clan estate.** The last wick makers inhabit a vast low vault braided from black stone strands. Tiny individual rooms line the braid. One warm doorway stands open for families from the drowned continent.

**Civic landmark.** Let the civic monument be a full-size outline of a vanished city scored into the cliff. Only the old threshold arches remain upright. An empty council bench faces the cloud sea.

**Outlying settlements and terrain.** Temple houses use pale lantern paper on their inner walls only. Terrace farmers float rice beds on condensed mist. Footprints persist in ash-white dust until a lamp turns toward them.

**Difficult approach.** Turn all guide lamps away from the overlook while keeping the warden’s flame alive. Raking light exposes the unlit stair by its shadow. Give the final landing space, silence and an unmistakable way back.

#### Silent Observatory • Dark Meridian

**Keep** a tilted brass sight over a black impact bowl. Near Lead Line, give the Inverted Star Sect a place to measure a star through solid stone. Preserve *Astrolabe of the Fallen Star*.

Turn the observatory inward. Brass sighting arms lean across a black impact basin. The astronomers’ dwellings occupy the counterweights. Their discarded dome panels face downward into a telescope drilled through rock.

**Inverted Star Sect complex.** Build the observatory as a colossal downward-facing eye. Its iris is a ring of brass classrooms turning separately around an empty shaft. A suspended lens beneath the foundation catches the transit of a dead star.

**Great clan estate.** Astronomers’ descendants inhabit two hollow counterweights on opposite ends of the sighting beam. Their long central dinner chamber stays level on a pivot while its windows move past the stars.

**Civic landmark.** A black stone amphitheatre cut into the impact bowl shows the night sky below the audience. Missing seats mark years stolen from the records.

**Outlying settlements and terrain.** The border post uses a shuttered slit aimed below the horizon. Tea grows on warm meteor fragments under mica cloth. Patches of ground frost sketch the lost orbit at dawn.

**Difficult approach.** Align the instrument on the gap in a star trail. Follow the counterweight down to a lens facing an empty orbit. The dusk transit leaves a recording in mica so the player can investigate later.

#### Hourglass Reach • Sandfall

**Keep** two halves of an hourglass separated by a moving fault. Near Pendulum, give the Last Grain Sect a place to hold one grain still as its neighbours age. Preserve *Needle of Lost Hours*.

Build two towns on moving halves of an hourglass fault. Upper workshops shed sand onto lower roofs. Roads curve along the falling shadow of a vanished bridge. One border stone stays fixed while everything around it ages.

**Last Grain Sect complex.** Build two vast tapering schools on opposite sides of a moving fault. Their tips never meet. A stream of sand between them forms the only shared lecture surface. Students occupy deep shelves inside the upper cone.

**Great clan estate.** The timekeepers’ ancestral house is a colossal pendulum bob. Its doors align with a different generation’s corridor at each extremity. A still hearth hangs on an inner swivel.

**Civic landmark.** The old bridge abutments become two public clock courts. A swinging passenger cabin crosses between them. The one fixed border stone stands in a ring of increasingly worn paving.

**Outlying settlements and terrain.** Hamlet roofs are half new clay and half ancient dust. Bamboo stems grow a lifetime along a single fence line. A trail of abandoned doorsteps shows the fault’s previous positions.

**Difficult approach.** Hold a single grain steady in a calibration frame. Its still shadow identifies the old border stone and the village folded inside it. A pendulum ferry provides a slow crossing while the fault is apart.

## Visual and literary research to use

Use the earlier **Lost Heart Continent** for wilderness spacing, **Great Divide** for mountain barriers, **Waterfall City** for occupied cliffs, **Floating Sword Sect** for the silhouette beneath the land, **Northern Frostlands** for the scale of the bones and **Thousand Island Sea** for submerged roads. Translate those compositions into the atlas's own places. Do not import the same spectacular object into every kingdom.

Study these landscape and building references for specific relationships.

- [Wudang Mountains](https://whc.unesco.org/en/list/705/) and [Mount Wuyi gallery](https://whc.unesco.org/en/list/911/gallery/) — trace how a bend in a ridge hides the next hall. Apply that to Bellwind Pass.
- [Honghe Hani terraces](https://whc.unesco.org/en/list/1111/) — follow water from forest to village to terraces at Rainweir.
- [Old Town of Lijiang gallery](https://whc.unesco.org/en/list/811/gallery/) — study how a channel changes the front door, bridge and lane at Jade Capital.
- [Persian caravanserais](https://whc.unesco.org/en/list/1668/) — study the sheltered sequence of arrival, unloading, watering and rest. Adapt the spatial logic to local materials at White Mile.

Use the following chapter examples to invent original crossings. Ask what guides the traveller, who operates the passage, which approaches compete and what the terrain reveals at altitude.

- **A passage that moves with its guide.** With Yang Yan aboard, the lethal heat of the Flowing Flame Sand Field parts around a passing shuttle. [Martial Peak, ch. 1426](https://www.divinedaolibrary.com/story/martial-peak/martial-peak-chapter-1426-quite-lively/)
- **A crossing operated by a crew.** At Devilfall Valley, cultivators aim flags at separate points on a teleportation formation. The stones light up as the first party stands in the center. [A Record of a Mortal’s Journey to Immortality, ch. 807](https://www.wuxiaworld.com/novel/rmji/rmji-chapter-807)
- **A weapon with competing entrances.** At Fallen Sword Abyss, disciples seize multiple ways into the sword. Their leader gets everyone inside and ends up stranded outside. [A Will Eternal, ch. 296](https://www.wuxiaworld.com/novel/a-will-eternal/awe-chapter-296)
- **A portable bridge.** The Immortality Bridgestone transports its bearer to a ruined city in the Realm of the Bridge Ruins. He still holds the stone on arrival. [I Shall Seal the Heavens, ch. 455](https://www.wuxiaworld.com/novel/i-shall-seal-the-heavens/issth-book-4-chapter-455)
- **Ridges that point to a hidden temple.** From above, the mountains around Sky Demon City resemble nine coiled dragons. All nine heads face a secluded lake containing the Ancient Demon Temple. [Renegade Immortal, ch. 568](https://www.wuxiaworld.com/novel/renegade-immortal/rge-chapter-568)

## Building register and duplicate review

Before construction, assign each building an address linked to its existing site ID. Keep the register expandable as new buildings are planned. Record the owner, daily use, era, site profile, foundation, footprint sketch, load path, height, roof section, façade rhythm, entrance sequence, interior plan, materials, weather response, unique detail, nearest lookalike and the structural difference between them. Record what supports every impossible span and how the local builders maintain it.

For each capital produce a skyline, a district plan and a cutaway through the main seat, clan estate and sect. Include one inhabited room and the service spaces beneath it. Show how the same world looks to a walking visitor, a resident, a flying immortal and someone approaching from the forbidden side. A building that looks impressive only from the front is unfinished.

Compare every finished building against its closest match across the atlas. Show footprints at the same scale with orientation normalised, untextured silhouettes from front and side, roof views and ground-level entrances. Check mirrored versions too. If the outlines, massing and way through repeat, redesign the underlying layout. Make a second pass over town plans, valley profiles, bridge approaches, skyline spacing and the distribution of wild land. Track actual coverage. These briefs describe the direction for the world. The eventual register must include every individual structure before claiming that the entire world has been built uniquely.

## How I will judge the result

Show the same seven journeys at Horizon, Flight, Ridge, Rooftop and Street. Include a side-by-side sheet of all 41 approaches in neutral daylight with labels and relic effects hidden, then show the relics in context. Compare the pairs most likely to blur together. Bellhaven hangs **under** an arch while Chainwall rides a **moving counterweight**. Glasswater crosses a reflected surface while Deep Ferry rows against memory. The public streets at Jade Capital follow water sideways while those at Rainweir climb its source.

For every region show one occupied street, one piece of wilderness with no settlement in view, one construction detail, the most difficult entrance and the view back from the destination. Trace each route in both directions. Flag missing assets, impossible slopes, blocked doorways and unsupported future mechanics honestly. Preserve the distinct places already in the world. Make the ground, the buildings and the journey tell the same story.
