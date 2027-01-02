// Hunting by hand: at the places kept for it (Sites, "hunt" and "king") live the website's own monsters, and one fights them
// with the sword in one's hand. This brings a ground's animals in as it comes near (Herd.cs), takes the blows, the steps aside
// and the arts from the keys, and shows what came of them (HuntHud.cs).
//
// Every blow is rolled, every wound counted and every kill paid by the engine (src/steam/hunts.ts over systems/hunt.ts), by
// the same rules as the website's hunt on foot. A driven-off hunter comes to where they arrived, with one point of vitality,
// and whatever they were cultivating goes on. Nothing here is kept in the save.
using System;
using System.Collections;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-54)] // after Acts (-55), before Rig (-50), which asks both what a key is for
    public sealed partial class Hunts : MonoBehaviour
    {
        public static Hunts Here { get; private set; }

        /// <summary>A ground wakes when one comes this near it, and is let go when one is this far off.</summary>
        const float Wakes = 170f, Sleeps = 215f;
        /// <summary>A terror's lair wakes only this near: close by, and never taking a ground's herd from round them.</summary>
        const float DenWakes = 70f;
        /// <summary>This near the place its terror waits, one is in the lair's own yard and meets the terror, however near a hunting ground lies (Kunlun's Broken Halls are 70 m from its lair, and its terror never came). Once met, it is left only past the second.</summary>
        const float DenYard = 25f, DenHolds = 60f;
        /// <summary>walker.ts, moves.ts: a step aside, its length, and how long before the next.</summary>
        const float DodgeSec = 0.55f, DodgeFar = 4.5f, DodgeWait = 1.1f;
        /// <summary>Where in each clip the blade is through them: measured on both bodies, where the point of the sword goes fastest.</summary>
        const float CutAt = 0.68f, HeavyAt = 0.27f;

        public SaveKeeper keeper;
        Rig rig; Walker walker; HuntHud hud; Herd herd; Sites.Site ground, waking; JsonValue told; float look, again, ran; bool said, held, driven; string greeted = "";

        sealed class Swing { public string clip; public float at, began; public Quarry prey; public bool burst; public int art = -1; public bool steps, spent; }
        Swing swing; float nextCut, nextBurst, buffered = -1f, dodging = -1f, nextDodge; int combo; float lastCut;
        Quarry prey, saidOf; float preyUntil, sayAgain;
        static readonly string[] Cuts = { "SwordCut1", "SwordCut2", "SwordCut3", "SwordCut4" };

        EngineHost Engine { get { return keeper.Engine; } }
        /// <summary>For the checks, and whoever asks whether there is a fight on.</summary>
        public Herd Herd { get { return herd; } }
        public Quarry Prey { get { return prey; } }
        public string Refused { get; private set; } = "";
        public bool Says { get { return said; } }
        public bool Dodging { get { return dodging >= 0f; } }
        public int Felled { get; private set; }
        /// <summary>What fell last, by the id of its kind (Stories.Things.cs).</summary>
        public string FelledLast { get; private set; } = "";
        public string LastGot { get; private set; } = "";
        public int DrivenOff { get; private set; }
        public bool Threatened { get { if (herd != null) foreach (var q in herd.all) if (q.Fights) return true; return false; } }

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; if (herd != null) herd.Leave(); Loose(); if (bits != null) bits.Forget(); }

        internal static string S(JsonValue v, string key) { return v?[key]?.AsString() ?? ""; }
        internal static float F(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Number ? (float)x.Number : 0f; }
        internal static bool B(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Bool && x.Bool; }

        /// <summary>On their own feet in the open, with nothing else going on.</summary>
        bool Afoot { get { return !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying && (Underground.Now == null || InDen) && !driven; } }

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; ran = walker.runSpeed; hud = gameObject.AddComponent<HuntHud>(); gameObject.AddComponent<BlowRings>(); hud.Build(rig.controls); hud.head = keeper.Hud; }
            if (!keeper.Living || !Engine.Hunts) { waking = null; if (herd != null) Debug.Log("[Hunts] " + ground.id + " is let go: " + (!keeper.Living ? "the engine is not running (" + (Engine == null ? "none" : Engine.State.ToString()) + ")" : "the engine does not know the hunts")); Sleep(); Hush(); return; } // an answer asked of an engine that has gone never comes
            Engine.Answer();
            var you = walker.transform.position;
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.4f; Choose(you); }
            if (herd == null) { Hush(); hud.Show(null, null, null, false); return; }
            Refused = S(Engine.View?["hunt"], "ground") == Told(ground) ? S(Engine.View["hunt"], "refused") : Refused;
            bool there = Afoot && !keeper.Hud.MenuOpen && Refused.Length == 0;
            herd.held = keeper.Hud.MenuOpen && Afoot && Refused.Length == 0;
            herd.Tick(Mathf.Min(Time.deltaTime, 0.1f), there ? (Vector3?)you : null, you);
            if (there) Hand(you); else if (dodging >= 0f || swing != null) Loose();
            Greet(you); Tell(you); Habit();
            if (prey != null && (!prey.Alive && Time.time > preyUntil || prey.Alive && !prey.Fights && Time.time > preyUntil)) prey = null;
            // With the sword out, what they come up to is told at the head of the screen instead of at its foot.
            var at = prey ?? (there && walker.Drawn ? Near(you) : null); hud.Show(Engine.View?["hunt"], at, herd, Threatened || at != null);
        }

        /// <summary>What a terror's page says it does, it does here too (src/steam/terror.ts): told twice a second how long the fight has gone on, but for the time a page lay over it.</summary>
        void Habit()
        {
            var q = ground != null && ground.kind == "lair" ? herd.all.Find(o => o.breed.king && o.Fights) : null;
            if (q == null) { fought = 0f; hud.habit = ""; return; } if (herd.held) return;
            fought += Time.deltaTime; if (fought < 0.5f) return; float sec = fought; fought = 0f;
            Engine.Habit(q.uid, q.breed.id, sec, v =>
            {
                if (v == null || !q.Fights) return; q.hastes = Mathf.Max(1f, F(v, "quick")); var word = S(v, "word"); foreach (var l in v["said"].Items) hud.Word(l.AsString());
                if (word != hud.habit && word.Length > 0 && Soundscape.Here != null) Soundscape.Here.Play("heavy", 0.25f, 0.6f); hud.habit = word;
            });
        }
        float fought;

        // ------------------------------------------------------------ which ground

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>
        /// How far a ground is, for waking it: across the flat, and further for every metre it lies above or below them
        /// past a hillside's worth. From a cliff top or a gorge floor it is a long way round, however near on the map.
        /// </summary>
        internal static float Far(Sites.Site s, Sites.Site king, Vector3 you)
        {
            float d = Flat(s.at, you) + Mathf.Max(0f, Mathf.Abs(s.at.y - you.y) - Hillside) * Climb;
            return king != null ? Mathf.Min(d, Flat(king.at, you) + Mathf.Max(0f, Mathf.Abs(king.at.y - you.y) - Hillside) * Climb) : d;
        }
        const float Hillside = 12f, Climb = 2.5f;

        void Choose(Vector3 you)
        {
            Sites.Site best = null, lair = null; float near = herd != null ? Sleeps : Wakes;
            var here = Sites.Here;
            if (herd == null && walker.Flying) return; // nothing wakes for somebody passing overhead
            if (here != null && Underground.Now == null)
            {
                // A lair keeps to itself (DenWakes) while a hunting ground is near enough to have its herd out: there is one herd at a
                // time, and the terror never takes a ground's from round them. Alone, it wakes as far off as a ground does, so its
                // terror is there long before the lair can be seen into.
                bool groundBy = false;
                foreach (var s in here.sites) { if (s.kind != "hunt") continue; var k = here.Find(s.id + "King"); if (Far(s, k, you) < Sleeps) { groundBy = true; break; } }
                foreach (var s in here.sites)
                {
                    bool den = s.kind == "lair"; if (s.kind != "hunt" && !den) continue; var k = den ? null : here.Find(s.id + "King");
                    float d = Far(s, k, you); if (ground != null && s.id != ground.id) d += Sleeps - Wakes; // it does not go back and forth between two
                    // Its terror once met, it is taken to be there until the engine says it is not: the first look has no answer yet.
                    if (den && groundBy)
                    {
                        bool met = ground != null && s.id == ground.id; float off = Flat(s.stand, you);
                        if (off < (met ? DenHolds : DenYard) && Mathf.Abs(s.stand.y - you.y) < (met ? Hillside * 1.5f : Hillside) && (met || !Threatened) && Dwells(s, met)) d = 0f;
                        else if (!met || !Threatened) d += Wakes - DenWakes;
                    }
                    if (d < near) { near = d; best = s; lair = k; }
                }
            }
            if (Underground.Now != null) best = DenOf(Underground.Now); // Hunts.Dens.cs
            if (ground != null && best != null && best.id == ground.id) { unwanted = 0; if (Time.unscaledTime > again) { again = Time.unscaledTime + 15f; Ask(ground, null); } return; }
            // Nothing near any more: let go once three looks together say so, and never while any of it is in their sight. One look alone took a
            // terror from before their eyes (the Coast's lies 90 m out from where one meets it, so its yard is nearly out of its own reach).
            if (herd != null && best == null)
            {
                if (unwanted++ == 0) Debug.Log("[Hunts] nothing near to stay awake for: " + ground.id + " is " + Far(ground, null, you).ToString("0") + " m off as the way round is counted, " + Flat(ground.at, you).ToString("0") + " m across the flat; they are at " + you.ToString("0") + " in " + (TileStreamer.HereId ?? "no land") + (here == null ? ", whose places are not in" : "") + (Underground.Now != null ? ", under the ground" : ""));
                if (unwanted < 3 || Underground.Now == null && herd.InSight()) return;
            }
            else unwanted = 0;
            // Between a lair and the ground beside it nothing is taken away, and nothing let in, while any of it is in their sight.
            if (herd != null && best != null && (best.kind == "lair" || ground.kind == "lair") && herd.InSight()) return;
            if (herd != null) { if (Threatened && best == null) herd.Calm(); Sleep(); }
            if (best == null || waking != null && waking.id == best.id) return;
            waking = best; Ask(best, lair);
        }

        int unwanted; // looks together that found nothing near, with a herd out

        /// <summary>Whether that lair's terror is there to be met: its lair found, and it alive. Asked again every five seconds; until the first answer, only when they have met it.</summary>
        bool Dwells(Sites.Site s, bool met)
        {
            if (dwelling != s.id) { dwelling = s.id; dwells = met; asks = 0f; }
            if (Time.unscaledTime > asks + 2f) dwells = met; // they were away: what was true then is asked afresh
            if (Time.unscaledTime >= asks) { asks = Time.unscaledTime + 5f; Engine.Beside("lair", s.id, v => { if (dwelling == s.id) dwells = B(v, "there"); }); }
            return dwells;
        }
        string dwelling; bool dwells; float asks;

        /// <summary>What lives there and how each measures against them, which changes as they grow.</summary>
        void Ask(Sites.Site s, Sites.Site lair)
        {
            Engine.Ground(Told(s), v =>
            {
                if (v == null) { waking = null; return; }
                if (ground != null && ground.id == s.id) { Learn(v); return; }
                if (waking == null || waking.id != s.id) return;
                waking = null; ground = s; told = v; again = Time.unscaledTime + 15f; Refused = S(v, "refused");
                var rules = new Rules { strike = F(v, "strike"), burst = F(v, "burst"), reach = F(v, "reach"), foeReach = F(v, "foeReach"), windup = F(v, "windup"), aggro = F(v, "aggro"), radius = F(v, "radius"), herdBack = F(v, "herdBack"), kingBack = F(v, "kingBack"), herd = (int)F(v, "herd") };
                var breeds = new List<Breed>(); foreach (var a in v["animals"].Items) breeds.Add(Read(a, new Breed()));
                if (s.kind == Herd.Den) { breeds.RemoveAll(b => b.id != s.look); rules.herd = s.way.Length; if (breeds.Count == 0) { Debug.LogError("[Hunts] no " + s.look + " on " + Told(s)); ground = null; return; } }
                var at = s.kind == "lair" ? Den(s) : s;
                herd = new Herd(at, s.kind == "lair" ? at : lair, rules, breeds, F(v, "kingIn")) { Blow = Blow, Healed = q => Engine.Calm(q.uid), GaveUp = q => hud.Word(q.breed.name + " cannot get to you, and goes home whole") };
                Debug.Log("[Hunts] " + s.id + " wakes, " + Flat(s.at, walker.transform.position).ToString("0") + " m off: " + breeds.Count + " kinds" + (breeds.Exists(b => b.king) ? ", its lord in " + F(v, "kingIn").ToString("0") + " s" : ", no lord") + (Refused.Length > 0 ? ", refused: " + Refused : ""));
            });
        }

        void Learn(JsonValue v)
        {
            told = v;
            foreach (var a in v["animals"].Items)
            {
                var b = herd.breeds.Find(o => o.id == S(a, "id")); if (b != null) { Read(a, b); continue; } if (ground.kind == Herd.Den) continue; // the others of its ground are up there
                // One that was not there when they came: a terror whose lair has just been found.
                b = Read(a, new Breed()); b.coming = Resources.LoadAsync<GameObject>("Monsters/" + b.id); herd.breeds.Add(b);
            }
        }

        /// <summary>A lair as a ground with its terror alone (src/steam/terror.ts): it waits where one stands before the lair.</summary>
        static Sites.Site Den(Sites.Site s) { return new Sites.Site { id = s.id, kind = s.kind, name = s.name, at = s.stand, stand = s.stand, yaw = s.yaw, room = Mathf.Max(s.room, 10f), way = s.way }; }

        static Breed Read(JsonValue a, Breed b)
        {
            b.id = S(a, "id"); b.name = S(a, "name"); b.rank = S(a, "rank"); b.strength = S(a, "strength"); b.leaves = S(a, "leaves"); b.king = B(a, "king"); b.shy = B(a, "shy"); b.danger = (int)F(a, "danger"); b.realm = (int)F(a, "realm"); b.every = F(a, "every"); return b;
        }

        /// <summary>For the check that walks into every cavern: the beasts go home and none comes until it is let. Two mouths have a terror before them (HuntsTour.cs tries those with it awake).</summary>
        public void Quiet_(bool on) { if (on) { Sleep(); Hush(); } enabled = !on; }

        void Sleep()
        {
            if (herd == null) return;
            herd.Leave(); herd = null; ground = null; prey = null; Refused = ""; greeted = ""; Loose(); if (Engine != null) Engine.LeaveGround(); if (hud != null) hud.Show(null, null, null, false);
        }

        // ------------------------------------------------------------ the hand

        /// <summary>The use key, pressed in the world: near an animal it draws the sword. True when it was for this.</summary>
        public static bool Press()
        {
            var h = Here; if (h == null || h.herd == null || !h.Afoot || h.Refused.Length > 0 || h.walker.riding != null || h.walker.Drawn || Acts.Here != null && Acts.Here.Says || h.Near(h.walker.transform.position) == null) return false;
            h.walker.ToggleSword(); return true;
        }

        /// <summary>The strike key. True when there is an animal it is meant for; then the blow is this one's to play.</summary>
        public static bool Strike()
        {
            var h = Here; if (h == null || h.herd == null || !h.Afoot || h.Refused.Length > 0) return false;
            if (!h.walker.Drawn) { if (h.herd.Nearest(h.walker.transform.position, 12f) == null) return false; h.walker.ToggleSword(); return true; }
            if (h.walker.figure == null || h.herd.Nearest(h.walker.transform.position, 12f) == null) return false;
            h.buffered = Time.time + 0.35f; return true;
        }

        void Hand(Vector3 you)
        {
            var c = rig.controls; bool world = c != null && c.World.enabled; var fig = walker.figure; if (fig == null) return;
            if (dodging >= 0f) { dodging += Time.deltaTime; if (dodging >= DodgeSec) { dodging = -1f; Loose(); } }
            if (world && c.Dodge.WasPressedThisFrame() && walker.riding == null && Time.time >= nextDodge && dodging < 0f) Dodge();
            if (dodging >= 0f) return;
            if (swing != null && Time.time > swing.began + 2.5f) Done(); // whatever became of it
            if (swing != null && swing.spent && Time.time >= nextCut) swing = null; // the rest of a blow may run into the next
            if (swing == null && walker.Drawn && world)
            {
                if (c.Burst.WasPressedThisFrame() && Time.time >= nextBurst && !fig.Busy) { if (!Spent()) Begin(Reach(you, 3.5f), true, -1); }
                else if (buffered > Time.time && Time.time >= nextCut && (!fig.Busy || IsCut(fig.TargetClip) || fig.TargetClip == "Heavy")) { buffered = -1f; Begin(Reach(you, 3.5f), false, -1); }
                else if (!fig.Busy) for (int i = 0; i < c.Arts.Length; i++) if (c.Arts[i].WasPressedThisFrame()) { if (AtNothing(you)) Alone(i); else Begin(Reach(you, 5f), false, i); break; }
            }
            if (swing != null && swing.steps && !swing.spent) Near_(you);
        }

        /// <summary>Too little qi for a burst, by the engine's own word: said at once, instead of a great swing that comes to nothing. The engine still judges every burst that is thrown.</summary>
        bool Spent()
        {
            var can = Engine.View?["hunt"]?["burst"]?["can"]; if (can == null || can.Kind != JsonKind.Bool || can.Bool) return false;
            if (Time.unscaledTime >= spentSaid) { spentSaid = Time.unscaledTime + 1.5f; hud.Word("Not enough qi for a burst"); }
            return true;
        }
        float spentSaid;

        /// <summary>Nobody near enough, on any side, to be there by the time an art lands.</summary>
        bool AtNothing(Vector3 you) { return herd.Nearest(you, 10f) == null && !Route.Flag("-artsatnothing"); }
        float nextAlone; internal int Alones { get; private set; } // for the check: how often it was asked for with nobody there

        /// <summary>An art with nothing near: the engine is asked first. One that only mends or strengthens is done, and then they move for it; one that needs
        /// somebody says so at once, instead of after the whole movement.</summary>
        void Alone(int art)
        {
            if (Time.time < nextAlone) return; nextAlone = Time.time + 0.5f; Alones++; Engine.Cast(art, "", "", v =>
            {
                if (v == null || herd == null || walker == null || walker.figure == null) return; var no = S(v, "refused"); if (no.Length > 0) { if (no != "Not yet." && no != "There is nothing there.") keeper.Hud.Toast(no, 3f); return; }
                foreach (var l in v["lines"].Items) hud.Word(l.AsString()); if (swing != null || dodging >= 0f || walker.figure.Busy) return; if (walker.figure.Once("Cast", 0.07f, 0.9f) && Soundscape.Here != null) Soundscape.Here.Play("cloth", 0.22f, 1.05f);
            });
        }

        static bool IsCut(string clip) { return Array.IndexOf(Cuts, clip) >= 0; }

        Quarry Reach(Vector3 you, float within) { return herd.Nearest(you, within, Facing()); }
        Vector3 Facing()
        {
            // Where they mean to go, or else where they look.
            var m = rig.controls.Move.ReadValue<Vector2>(); if (m.sqrMagnitude > 0.1f && walker.cam != null) return (Quaternion.Euler(0, walker.cam.eulerAngles.y - FollowCamera.Turned, 0) * new Vector3(m.x, 0, m.y)).normalized;
            return walker.transform.forward;
        }

        void Begin(Quarry at, bool burst, int art)
        {
            var f = walker.figure; string clip; float speed, contact;
            if (art >= 0) { clip = "Cast"; speed = 0.9f; contact = 0.45f; }
            else if (burst) { clip = "Heavy"; speed = 1.25f; contact = HeavyAt; nextBurst = Time.time + 0.9f; nextCut = Time.time + 0.9f; }
            else
            {
                combo = Time.time < lastCut + 1.3f ? (combo + 1) % Cuts.Length : 0; clip = Cuts[combo]; speed = 1.24f; contact = CutAt; lastCut = Time.time; nextCut = Time.time + herd.rules.strike;
            }
            if (!f.Once(clip, 0.07f, speed) && !f.Once(clip = "Attack", 0.07f, 1.2f)) return;
            // The owner's own way back from each cut, for one who stands: a further cut, a step or a dodge breaks it off.
            if (!burst && art < 0 && clip == Cuts[combo]) f.Then("SwordRecover" + (combo + 1), 0.3f, 1.24f);
            swing = new Swing { clip = clip, at = contact, began = Time.time, prey = at, burst = burst, art = art };
            if (Soundscape.Here != null) Soundscape.Here.Play("cloth", burst ? 0.4f : 0.22f, burst ? 0.8f : 1.05f);
            if (at == null || walker.riding != null) return;
            // They turn to it and step in, and the blow has their weight behind it: no sliding about in the middle of one.
            Hold(true); swing.steps = held;
        }

        /// <summary>Turning to it, and the step that brings it into reach.</summary>
        void Near_(Vector3 you)
        {
            var q = swing.prey; if (q == null || q.beast == null) return; var to = q.At - you; to.y = 0f;
            float gap = q.Edge(you); bool step = gap > 0.95f && gap < 3.5f && q.Alive && swing.art < 0;
            walker.steerTo = step ? you + to.normalized * 2f : (Vector3?)null; walker.steerRun = gap > 1.7f;
            if (!step && to.sqrMagnitude > 0.01f) walker.transform.rotation = Quaternion.Slerp(walker.transform.rotation, Quaternion.LookRotation(to), 1f - Mathf.Exp(-16f * Time.deltaTime));
        }

        void Hold(bool on)
        {
            if (on == held) return;
            if (on && walker.frozen) return; // somebody else has them
            held = on; walker.frozen = on; if (!on) { walker.steerTo = null; walker.steerRun = false; }
        }

        /// <summary>Their own feet again: after a blow, a step aside, or whatever cut it short.</summary>
        void Loose() { if (walker == null) return; swing = null; dodging = -1f; walker.runSpeed = ran; Hold(false); }
        void Done() { swing = null; Hold(false); }
        /// <summary>Something else takes them in hand (a cave, Underground.Go): whatever the hunt was holding is let go first.</summary>
        public static void LetGo() { if (Here != null && Here.rig != null) Here.Loose(); }

        /// <summary>
        /// Whether something is on them now, so that they may not take to the air or duck into a cave: either was a free
        /// way out of any fight, a terror's too, and left the beast whole again. Says why, when it is so. A beast is
        /// still outrun on foot, as on the website.
        /// </summary>
        public static bool Pinned()
        {
            var h = Here; if (h == null || h.herd == null || !h.Threatened) return false;
            if (Time.unscaledTime >= h.pinnedSaid) { h.pinnedSaid = Time.unscaledTime + 4f; h.keeper.Hud.Toast("Not with a beast at your heels. Drive it off, or outrun it on foot.", 3.5f); }
            return true;
        }
        float pinnedSaid;
        /// <summary>The same, only asked: for what looks at it every frame by itself, and must not put the words up.</summary>
        public static bool Pressed { get { return Here != null && Here.herd != null && Here.Threatened; } }

        void Dodge()
        {
            Done(); if (walker.frozen) return;
            var m = rig.controls.Move.ReadValue<Vector2>(); var way = m.sqrMagnitude > 0.1f ? Facing() : -walker.transform.forward;
            Hold(true); dodging = 0f; nextDodge = Time.time + DodgeWait; walker.runSpeed = DodgeFar / DodgeSec; walker.steerRun = true; walker.steerTo = walker.transform.position + way * 30f;
            walker.figure.Once("Dodge", 0.05f, 2.3f); buffered = -1f;
            if (Soundscape.Here != null) Soundscape.Here.Play("cloth", 0.5f, 0.85f);
        }

        // ------------------------------------------------------------ what a blow feels like: looks alone, the engine has spoken already

        HandBits bits;
        /// <summary>For the checks: when the last blow came to where its blade is, and nothing felt at all, to set beside it.</summary>
        public float MetAt { get; private set; }
        public int Bites { get; private set; }
        [NonSerialized] public bool plain;
        static readonly Color Hot = new Color(1.7f, 1.45f, 1f, 0.9f), Cooler = new Color(1.3f, 0.95f, 0.55f, 0.8f);

        /// <summary>The blade has bitten: a blink's stop, a small give of the picture, and light off the wound. `hard` 0 to 1, `s` the blow that met.</summary>
        void Bite(Quarry q, float hard, Swing s)
        {
            if (plain) return; Bites++;
            var you = walker.transform.position; var b = q.beast; var along = b.transform.forward; along.y = 0f; along.Normalize(); var to = you - q.At; to.y = 0f; float spine = Mathf.Max(0f, b.deep * 0.5f - b.half);
            var near = q.At + along * Mathf.Clamp(Vector3.Dot(to, along), -spine, spine); var way = near - you; way.y = 0f; way = way.sqrMagnitude > 0.01f ? way.normalized : walker.transform.forward;
            // The answer comes a moment later: by then they may be stepping aside, or in their next blow. Neither is stopped.
            if (walker.figure != null && walker.figure.Busy && walker.figure.TargetClip == s.clip && (swing == null || swing == s)) walker.figure.Halt(Mathf.Lerp(0.035f, 0.07f, hard));
            b.Shove(way, hard);
            if (rig.follow != null) rig.follow.Nudge(way * Mathf.Lerp(0.03f, 0.08f, hard));
            if (bits == null) bits = new HandBits();
            bits.Throw(HandBits.Sort.Sparks, near - way * b.half + Vector3.up * (b.hover + Mathf.Clamp(b.tall * 0.55f, 0.3f, 1.4f)), way * 1.6f + Vector3.up * 1.3f, 0.65f, Mathf.Lerp(0.2f, 0.55f, hard), Mathf.Lerp(0.010f, 0.016f, hard), 0.38f, Hot, Cooler, q.At.y);
        }

        /// <summary>Which way it lies from where the picture looks, degrees, to the right above 0.</summary>
        float From(Quarry q) { var d = q.At - walker.transform.position; return Mathf.DeltaAngle(rig.follow != null ? rig.follow.yaw : walker.transform.eulerAngles.y, Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg); }

        // After the clips have moved: the blade is where the picture shows it.
        void LateUpdate()
        {
            if (bits != null) bits.Draw(0);
            if (swing == null || swing.spent || herd == null) { if (swing != null && !walker.figure.Busy) Done(); return; }
            if (walker.figure.TargetClip != swing.clip) { Done(); return; } // cut short: no blow at all
            if (walker.figure.Through(swing.clip) < swing.at) return;
            swing.spent = true; MetAt = Time.time; Hold(false); Land(swing);
        }

        void Land(Swing s)
        {
            var you = walker.transform.position; float reach = herd.rules.reach - Herd.Bodies + (walker.riding != null ? 0.8f : 0f);
            var q = s.prey != null && s.prey.Alive && s.prey.Edge(you) <= reach ? s.prey : herd.Nearest(you, reach, walker.transform.forward);
            if (s.art >= 0)
            {
                // An art goes to what they faced, a little further than the blade.
                if (q == null && s.prey != null && s.prey.Alive && s.prey.Edge(you) <= reach + 1.5f) q = s.prey;
                Engine.Cast(s.art, q != null ? q.uid : "", q != null ? q.breed.id : "", v => Came(q, v, 0.5f, s)); return;
            }
            if (q == null) { if (Soundscape.Here != null) Soundscape.Here.Play("slice", 0.15f, 0.8f); return; }
            if (s.burst) nextBurst = Time.time + herd.rules.burst;
            Engine.StrikeFoe(q.uid, q.breed.id, s.burst, v => { if (s.burst && v != null && S(v, "refused").Length > 0) nextBurst = Mathf.Min(nextBurst, Time.time + 0.9f); Came(q, v, s.burst ? 0.8f : 0.5f, s); });
        }

        /// <summary>What the engine says came of a blow or an art.</summary>
        void Came(Quarry q, JsonValue v, float loud, Swing s)
        {
            if (v == null || herd == null) return;
            var no = S(v, "refused"); if (no.Length > 0) { if (no != "Not yet." && no != "There is nothing there.") keeper.Hud.Toast(no, 3f); return; }
            foreach (var l in v["lines"].Items) hud.Word(l.AsString());
            if (q == null || q.beast == null || F(v, "part") < 0f) return;
            prey = q; preyUntil = Time.time + 6f; var snd = Soundscape.Here;
            if (!B(v, "hit")) { hud.Blow("missed", false); if (snd != null) snd.Play("slice", 0.15f, 0.8f); herd.Wounded(q, 0f); return; }
            hud.Blow(S(v, "amount"), B(v, "crit")); hud.Struck(q, S(v, "amount"), B(v, "crit"));
            float low = 1.15f / q.beast.Weight; if (snd != null) { snd.Play(loud > 0.6f ? "heavy" : "hit", loud, low); if (B(v, "crit")) snd.Play("slice", 0.35f, 1.1f); }
            q.part = F(v, "part"); Bite(q, loud > 0.6f || B(v, "crit") ? 1f : 0.35f, s);
            if (!B(v, "fell")) { if (q.Alive) herd.Wounded(q, F(v, "stun")); return; }
            herd.Fell(q); Felled++; FelledLast = q.breed.id; LastGot = S(v, "got"); preyUntil = Time.time + 2.5f; if (snd != null) snd.Play("body", 0.6f, low * 0.8f);
            keeper.Hud.Toast(q.breed.name + " falls" + (LastGot.Length > 0 ? ": " + LastGot : "") + ".", 6f);
        }

        // ------------------------------------------------------------ their blows

        void Blow(Quarry q, bool near)
        {
            prey = q; preyUntil = Time.time + 6f; var snd = Soundscape.Here;
            if (snd != null && q.beast.Weight > 1.5f) snd.Play("heavy", 0.35f, 0.8f / q.beast.Weight);
            if (!near || Dodging || Refused.Length > 0) { hud.Word(near ? "You step aside" : "It falls short"); return; }
            Engine.Struck(q.uid, q.breed.id, v =>
            {
                if (v == null || driven) return; float from = q.beast != null ? From(q) : 0f;
                if (!B(v, "hit")) { hud.Word(q.breed.name + " misses"); return; }
                hud.Hurt(F(v, "part"), S(v, "amount"), from); if (S(v, "absorbed").Length > 0) hud.Word("Your tempered skin takes " + S(v, "absorbed") + " of it" + HuntHud.Side(from));
                if (snd != null) snd.Play("body", 0.55f, 0.9f);
                // Not in the middle of their own blow: one who has begun to strike strikes.
                if (swing == null && walker.figure != null && !walker.figure.Busy) walker.figure.Once("Flinch", 0.06f);
                if (B(v, "fell")) StartCoroutine(Off(S(v, "line")));
            });
        }

        /// <summary>Driven off: the dark comes down, and they stand where they came into this land.</summary>
        IEnumerator Off(string line)
        {
            driven = true; DrivenOff++; Loose(); if (herd != null) herd.Calm(); prey = null; walker.frozen = true;
            yield return Curtain.Draw(1f, 0.9f);
            walker.frozen = false; string land = TileStreamer.HereId; var to = new List<Rig.Footing>();
            foreach (var p in keeper.places) if (p.region == land && p.id == SaveKeeper.Arrival) to.Add(new Rig.Footing { at = p.at, facing = p.facing });
            if (Underground.Now != null) Underground.Now.Left();
            if (to.Count > 0) rig.Return(to, 80f); // if the arrival cannot be stood on, not back into the fight
            if (walker.Drawn) walker.Sheath(true);
            float until = Time.unscaledTime + 20f; while (rig.Holding && Time.unscaledTime < until) yield return null;
            keeper.Hud.Toast(line, 8f); driven = false;
            yield return Curtain.Draw(0f, 1.1f);
        }

        // ------------------------------------------------------------ what is read

        Quarry Near(Vector3 you) { return herd.Nearest(you, 9f, walker.transform.forward); }

        /// <summary>On coming into a ground: its name and what lives there, or why it is not for them yet. Once a visit.</summary>
        void Greet(Vector3 you)
        {
            if (greeted == ground.id || ground.kind == "lair" || !Afoot || keeper.Hud.MenuOpen || Flat(you, ground.at) > herd.rules.radius + 8f) return;
            greeted = ground.id; var names = new List<string>(); foreach (var b in herd.breeds) if (!b.king) names.Add(b.name);
            keeper.Hud.Toast("<b>" + (ground.kind == Herd.Den ? Capital(ground.name) : S(told, "name")) + "</b>\n" + (Refused.Length > 0 ? Refused : string.Join(", ", names)), 6f);
        }

        void Tell(Vector3 you)
        {
            var acts = Acts.Here; if (!Afoot || keeper.Hud.MenuOpen || acts != null && acts.Says || Ferry.Near != null || walker.Drawn && Refused.Length == 0) { Hush(); return; }
            var q = Near(you); if (q == null) { Hush(); return; }
            if (said && q == saidOf && Time.unscaledTime < sayAgain) return; saidOf = q; sayAgain = Time.unscaledTime + 0.25f; // the words are not put together every frame
            said = true; var b = q.breed; bool key = Refused.Length == 0 && walker.riding == null;
            keeper.Hud.Say(b.name + "   " + b.rank, Refused.Length > 0 ? Refused : Capital(b.strength) + (b.leaves.Length > 0 ? ". " + b.leaves : ""), key);
        }

        internal static string Capital(string s) { return s.Length > 0 ? char.ToUpperInvariant(s[0]) + s.Substring(1) : s; }

        void Hush()
        {
            if (!said) return; said = false;
            if (Acts.Here != null && Acts.Here.Says) return; // the line is theirs now
            keeper.Hud.Say(null, null, false);
        }
    }
}
