// Ten side stories of the first lands and the shy lamplighter of the Fens. The words are those the owner said yes to on 29 December 2026 (TO-READ 49 and
// 52 to 61), letter for letter. Every find and meeting in them is the engine's own and pays what it always paid; Nine in the Right Order pays nothing.
// Two need something to be seen, made here as the player comes near: leaves on the Cloud-Washing Steps from dusk to six, and nine stone heads round the
// Stele of the Nine Serpents. The lamplighter's lamp is the third light of the lantern bridge (Wonders.cs).
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        /// <summary>What a wonder has seen the player do in this sitting, by name: for beats that wait for it (`sign`).</summary>
        static readonly HashSet<string> signs = new HashSet<string>();
        internal static void Sign(string what) { if (signs.Add(what) && Loud) Debug.Log("[Stories] sign " + what); }
        /// <summary>For the checks.</summary>
        internal static bool Signed(string what) { return signs.Contains(what); }

        static partial void SmallC(List<Story> stories)
        {
            stories.AddRange(new[]
            {
                // ================================================================ Azure Foothills
                new Story { id = "patriarchPineTale", land = "azureFoothills", title = "Under the First Patriarch's Pine", beats = new[]
                {
                    new Beat { name = "pine", site = "patriarchPine", within = 9f, unless = "secret|azureUrn", line = "The roots have lifted the stones he sat on." },
                    new Beat { name = "seat", seat = "the First Patriarch's seat", sat = 6f, line = "From here the whole sect lies under one branch." },
                    new Beat { name = "urn", found = "azureUrn", line = "An urn, set where only somebody sitting would see it.", note = End },
                } },
                new Story { id = "greymaneWaits", land = "azureFoothills", title = "Greymane Waits", beats = new[]
                {
                    new Beat { name = "lu", spoke = "elder|luChangfeng", unless = "lair|terror_azureFoothills", who = "Lu Changfeng", line = "Greymane does not hunt us. He waits, and we come to him. Remember who chose." },
                    new Beat { name = "falls", seat = "the seat by Twin Falls", sat = 6f, unless = "lair|terror_azureFoothills", line = "Across the water, something large has worn a path to its own door." },
                    new Beat { name = "lair", site = "terror_azureFoothills", within = 14f, after = "falls", unless = "lair|terror_azureFoothills", line = "The grass is pressed flat. He has been watching the falls too.", note = End },
                } },
                new Story { id = "whoSweeps", land = "azureFoothills", title = "Who Sweeps the Steps", beats = new[]
                {
                    new Beat { name = "dusk", site = "cloudWashingSteps", within = 9f, from = LeavesFrom, until = LeavesTo, sign = "leavesLie", line = "Leaves lie on every step." },
                    new Beat { name = "morning", site = "cloudWashingSteps", within = 9f, from = LeavesTo + 0.05f, until = 11f, after = "dusk", line = "The steps are bare, and still wet. No broom stands anywhere.", note = End },
                } },

                // ================================================================ Willowmere Plains
                new Story { id = "rainForStele", land = "willowmere", title = "Rain for the Stele", beats = new[]
                {
                    new Beat { name = "stone", site = "rainCallingStele", within = 7f, line = "A prayer for rain. The last line is worn away by hands." },
                    new Beat { name = "told", spoke = "towns", sky = "wet", line = "We read it out when it rains. Badly. It has never minded." },
                    new Beat { name = "dyke", seat = "the seat on the old dyke", sat = 8f, sky = "wet", after = "stone", line = "Voices from the field, not quite together.", note = End },
                } },
                new Story { id = "boysWatch", land = "willowmere", title = "The Boy's Watch", beats = new[]
                {
                    new Beat { name = "told", spoke = "towns", unless = "secret|willowCairn", line = "A boy kept watch from the only high ground. He counted boats until they all came home." },
                    new Beat { name = "cairn", found = "willowCairn", line = "One stone for every boat. The last was laid with care.", note = End },
                } },

                // ================================================================ Blackwind Marsh
                new Story { id = "offeringDry", land = "blackwindMarsh", title = "The Offering That Stays Dry", beats = new[]
                {
                    new Beat { name = "told", spoke = "towns", unless = "secret|marshUrn", line = "The shrine went under. The offering jar never got wet. Do not ask me how." },
                    new Beat { name = "shrine", site = "drownedShrine", within = 16f, way = true, unless = "secret|marshUrn", line = "Only the roof is left above the water." },
                    new Beat { name = "jar", found = "marshUrn", line = "Under the step, a jar. The cloth round it is dry.", note = End },
                } },
                new Story { id = "namesOnWillow", land = "blackwindMarsh", title = "Names on the Willow", beats = new[]
                {
                    new Beat { name = "cords", site = "hangingWillow", within = 9f, way = true, line = "Red cords, hundreds of them. Each has a name tied into the knot." },
                    new Beat { name = "lagoon", seat = "the seat over the lagoon", sat = 8f, sky = "still", after = "cords", line = "The cords move when there is no wind.", note = End },
                } },
                new Story { id = "nineInOrder", land = "blackwindMarsh", title = "Nine in the Right Order", beats = new[]
                {
                    new Beat { name = "stone", site = "serpentStele", within = 12f, way = true, line = "Nine serpents, and only one looks at you." },
                    new Beat { name = "turned", site = "serpentStele", within = 20f, way = true, sign = "headTurned", line = "Stone grinds on stone. Another head has turned." },
                    new Beat { name = "all", site = "serpentStele", within = 20f, way = true, sign = "allTurned", note = End },
                } },

                // ================================================================ Red Dust Crossroads
                new Story { id = "roundTollFort", land = "redDust", title = "The Short Cut Round the Toll Fort", beats = new[]
                {
                    new Beat { name = "told", spoke = "towns", unless = "secret|redDustBones", line = "One caravan master never paid the toll. He knew a way round. He took it once too often." },
                    new Beat { name = "ruts", seat = "the seat under the old arches", sat = 6f, unless = "secret|redDustBones", line = "Wheel ruts, going where no road goes." },
                    new Beat { name = "ledger", found = "redDustBones", line = "His ledger is with him. Every toll he saved is written down.", note = End },
                } },
                new Story { id = "smugglersHill", land = "redDust", title = "The Smugglers' Hill", beats = new[]
                {
                    new Beat { name = "told", spoke = "towns", unless = "secret|redDustUrn", line = "They watched the gates from a hill and moved when the guard changed." },
                    new Beat { name = "gates", seat = "the seat where the sand begins", sat = 6f, unless = "secret|redDustUrn", line = "From here both gates can be seen, and nobody at the gates looks up." },
                    new Beat { name = "urn", found = "redDustUrn", line = "Left for somebody who did not come back for it.", note = End },
                } },

                // ================================================================ Ghostlight Fens: the lantern bridge, and Lampwick where one hears of it
                new Story { id = "shyLamplighter", land = "ghostlightFens", title = "The Shy Lamplighter", beats = new[]
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(-2124f, -5120f), within = 200f, line = "The third one past the bridge won't stay lit. I've changed the wick, the oil and the lamp." },
                    new Beat { name = "looked", site = "hpLanternBridge", within = 60f, way = true, sign = "shyLooked", line = "It goes out as you look at it. Look away, and it is lit." },
                    new Beat { name = "behind", site = "hpLanternBridge", within = 60f, way = true, sign = "shyBehind", after = "looked", line = "Behind you, someone small blows on their fingers and lights it again. They would rather not be watched.", note = End },
                } },
            });
        }

        const float LeavesFrom = 18f, LeavesTo = 6f;

        // ---- Who Sweeps the Steps (Azure Foothills): fallen leaves on every tread from dusk until six, then none.
        sealed class StepLeaves : Wonders.Wonder
        {
            readonly List<Transform> leaves = new List<Transform>(); float full;
            public override float Reach { get { return 120f; } }
            public override void Begin()
            {
                if (TileStreamer.World == null || !TileStreamer.World.ReadyRound(at, 20f)) throw new Exception("its ground is not in"); // asked again in a moment
                var piece = Resources.Load<GameObject>("Pieces/litterLeaves"); if (piece == null) throw new Exception("the kit's fallen leaves are not among the pieces");
                var dice = new System.Random(6031); var f = Fore(); var right = new Vector3(f.z, 0f, -f.x); int solid = FollowCamera.Solid & ~(1 << 2); var laid = new List<Vector3>();
                for (int n = 0; n < 260 && leaves.Count < 26; n++)
                {
                    var p = at + f * (((float)dice.NextDouble() - 0.5f) * 16f) + right * (((float)dice.NextDouble() - 0.5f) * 4.4f); float turn = (float)dice.NextDouble() * 360f, size = 0.45f + 0.3f * (float)dice.NextDouble(); RaycastHit hit;
                    if (!Physics.Raycast(p + Vector3.up * 9f, Vector3.down, out hit, 18f, solid, QueryTriggerInteraction.Ignore) || hit.collider is TerrainCollider || hit.normal.y < 0.9f) continue; // on the stone alone
                    if (laid.Exists(o => (o - hit.point).sqrMagnitude < 0.5f)) continue; laid.Add(hit.point);
                    var go = Instantiate(piece, hit.point + Vector3.up * 0.01f, Quaternion.Euler(0f, turn, 0f), root); go.name = "fallen leaves"; go.transform.localScale = Vector3.one * size; foreach (var c in go.GetComponentsInChildren<Collider>()) Destroy(c); go.SetActive(false); leaves.Add(go.transform);
                }
                if (leaves.Count == 0) throw new Exception("no step found to lay leaves on"); if (Loud) Debug.Log("[Stories] leaves on the steps: " + leaves.Count); full = DayClock.Within(DayClock.Now != null ? DayClock.Now.hour : 12f, LeavesFrom, LeavesTo) ? 1f : 0f; Lay();
            }
            void Lay() { int on = Mathf.RoundToInt(full * leaves.Count); for (int i = 0; i < leaves.Count; i++) if (leaves[i].gameObject.activeSelf != i < on) leaves[i].gameObject.SetActive(i < on); }
            public override void Tick(float dt, float near, float hour)
            {
                // They come down one by one; at six they are gone while nobody looks, and in any case by a quarter past.
                float want = DayClock.Within(hour, LeavesFrom, LeavesTo) ? 1f : 0f;
                if (want > full) full = near > 40f ? 1f : Mathf.MoveTowards(full, 1f, dt / 30f);
                else if (want < full) { var cam = Camera.main; bool looks = cam != null && near < 60f && Vector3.Dot(cam.transform.forward, (at - cam.transform.position).normalized) > 0.3f; if (!looks || hour > LeavesTo + 0.25f) full = 0f; }
                Lay(); if (full > 0.8f) Sign("leavesLie");
            }
        }

        // ---- Nine in the Right Order (Blackwind Marsh): nine stone heads on low posts round the stele. One looks outward, at whoever comes; the others look in. Stand before that
        // one and it turns away, and another turns to look. Any other does nothing. At the ninth all of them look outward, until the game is closed.
        sealed class NineHeads : Wonders.Wonder
        {
            const int Many = 9; const float Out = 5.6f, Close = 1.5f; static int told; // how many have been answered, in this sitting
            readonly Transform[] head = new Transform[Many]; readonly float[] yaw = new float[Many]; float stood;
            public override float Reach { get { return 140f; } }
            /// <summary>Which head is the n-th: as the serpents of the stele rise, from the lowest to the highest (mire.py).</summary>
            static int Turn(int n) { return n * 2 % Many; }
            float Want(int i) { bool outward = told >= Many || i == Turn(told); return i * 360f / Many + (outward ? 0f : 180f); }
            public override void Begin()
            {
                if (TileStreamer.World == null || !TileStreamer.World.ReadyRound(at, 16f)) throw new Exception("its ground is not in");
                for (int i = 0; i < Many; i++)
                {
                    float a = i * Mathf.PI * 2f / Many; var p = at + Ahead(a) * Out; bool hot; float water = Waters.Over(p, out hot), top = Mathf.Max(Floor(p, 3f), float.IsNaN(water) || float.IsInfinity(water) || water > p.y + 4f || water < p.y - 4f ? -1e6f : water) + 0.75f;
                    Thing("post of a serpent " + i, HandMesh.Get("story-serpent-post", Post), new Vector3(p.x, top, p.z), Color.black).rotation = Quaternion.Euler(0f, i * 40f, 0f);
                    head[i] = Thing("serpent's head " + i, HandMesh.Get("story-serpent-head", Head), new Vector3(p.x, top, p.z), Color.black); yaw[i] = Want(i); head[i].rotation = Quaternion.Euler(0f, yaw[i], 0f);
                }
            }
            static Vector3 Ahead(float a) { return new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)); }
            static void Post(HandMesh h)
            {
                Color stone = HandMesh.Ink("#7f8a80"), dark = HandMesh.Ink("#5f6a62");
                h.Turned(new Vector3(0f, -3f, 0f), stone, 8, new Vector2(0.3f, 0f), new Vector2(0.24f, 2.86f), new Vector2(0.29f, 2.9f), new Vector2(0.29f, 3f), new Vector2(0f, 3f)).Turned(new Vector3(0f, -0.62f, 0f), dark, 8, new Vector2(0.25f, 0f), new Vector2(0.33f, 0.06f), new Vector2(0.25f, 0.13f));
            }
            static void Head(HandMesh h)
            {
                Color stone = HandMesh.Ink("#8b968b"), dark = HandMesh.Ink("#5f6a62"), eye = HandMesh.Ink("#e2b64a");
                h.Turned(Vector3.zero, stone, 8, new Vector2(0.2f, 0f), new Vector2(0.15f, 0.16f), new Vector2(0.13f, 0.34f), new Vector2(0.17f, 0.46f), new Vector2(0f, 0.54f)); // the neck, and the skull over it
                h.Box(new Vector3(0f, 0.43f, 0.2f), new Vector3(0.28f, 0.17f, 0.42f), stone, Quaternion.Euler(8f, 0f, 0f), 0.7f, 0.9f).Box(new Vector3(0f, 0.32f, 0.2f), new Vector3(0.22f, 0.05f, 0.36f), dark, Quaternion.Euler(12f, 0f, 0f)); // the upper jaw and the lower
                foreach (int s in new[] { -1, 1 }) h.Box(new Vector3(s * 0.125f, 0.49f, 0.2f), new Vector3(0.05f, 0.06f, 0.07f), eye).Box(new Vector3(s * 0.12f, 0.54f, 0.16f), new Vector3(0.07f, 0.035f, 0.16f), dark, Quaternion.Euler(-8f, 0f, s * 14f));
            }
            public override void Tick(float dt, float near, float hour)
            {
                for (int i = 0; i < Many; i++) { float w = Want(i); if (Mathf.Abs(Mathf.DeltaAngle(yaw[i], w)) < 0.01f) continue; yaw[i] = Mathf.MoveTowardsAngle(yaw[i], w, dt * 70f); head[i].rotation = Quaternion.Euler(0f, yaw[i], 0f); }
                if (told >= Many || near > 30f) return; var you = Feet(); int now = Turn(told); bool there = Flat(you, head[now].position) < Close && Mathf.Abs(Mathf.DeltaAngle(yaw[now], Want(now))) < 1f;
                for (int i = 0; i < Many && there; i++) if (i != now && Flat(you, head[i].position) < Flat(you, head[now].position)) there = false; // the one they stand before
                stood = there ? stood + dt : 0f; if (stood < 1f) return; stood = 0f; told++; Sign(told >= Many ? "allTurned" : "headTurned"); if (Loud) Debug.Log("[Stories] serpents answered: " + told + " of " + Many);
            }
        }
    }
}
