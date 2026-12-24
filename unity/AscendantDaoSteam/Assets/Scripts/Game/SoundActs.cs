// What the cultivator does, heard: blades drawn back for a cut, a technique by its element, doors, pages, a find, qi that gathers. It only looks at
// what others already show, and changes none of it: no blow, timing, reward or save hangs on a sound.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundActs : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || !SoundBook.Has("act.swing")) return; var go = new GameObject("Sounds of deeds"); DontDestroyOnLoad(go); go.AddComponent<SoundActs>(); }

        Rig rig; SaveKeeper keeper; float look, doors; string clip = "", found, casting; int slot = -1; bool page, map, begun; float aloft, doorNext; MapScreen chart; CharacterController body; QiSigns signs; float qi;
        readonly Dictionary<Doorway, float> ajar = new Dictionary<Doorway, float>(); readonly List<Doorway> gone = new List<Doorway>();

        void Update()
        {
            if (rig == null || keeper == null)
            {
                if (Time.unscaledTime < look) return; look = Time.unscaledTime + 1f; rig = FindAnyObjectByType<Rig>(); keeper = FindAnyObjectByType<SaveKeeper>(); if (rig == null || rig.walker == null || keeper == null) { rig = null; return; }
                SoundBook.Ready("act.draw", "act.sheathe", "act.swing", "act.page", "act.wade", "act.takeoff", "act.touchdown", "act.land", "act.map.open", "act.map.shut", "act.coins", "door.open", "door.shut", "act.breakthrough", "act.breakthrough.hold", "act.breakthrough.fail", "qi.gather");
            }
            Blade(rig.walker); Pages(); Found(); Fall(rig.walker); Gather();
            if (Time.time >= doors) { doors = Time.time + 0.1f; Doors(rig.walker.transform.position); }
        }

        /// <summary>A cut is heard as it is begun; a technique as it leaves the hand.</summary>
        void Blade(Walker w)
        {
            var c = rig.controls; if (c != null) for (int i = 0; i < c.Arts.Length; i++) if (c.Arts[i] != null && c.Arts[i].WasPressedThisFrame()) { slot = i; SoundBook.Ready(SoundBook.Art(ArtIn(i))); }
            var f = w.figure; string now = f != null && f.Busy ? f.TargetClip : "";
            if (now != clip)
            {
                clip = now; casting = null;
                if (now.StartsWith("SwordCut") || now == "SwordThrust" || now == "Attack") SoundBook.Play("act.swing"); else if (now == "Heavy") SoundBook.Play("act.swing", 1.4f, 0.8f); else if (now == "Cast") casting = ArtIn(slot) ?? "";
            }
            if (casting != null && f != null && f.Through("Cast") >= 0.4f) { SoundBook.Play(SoundBook.Art(casting)); casting = null; }
        }

        /// <summary>What the technique in a place on their belt is called, as the engine tells it for the screen.</summary>
        string ArtIn(int i)
        {
            var v = keeper.Engine != null ? keeper.Engine.View : null; var all = v?["hunt"]?["arts"]; if (all == null || !all.IsArray) return null;
            foreach (var a in all.Items) { var n = a["slot"]; if (n != null && n.Kind == JsonKind.Number && (int)n.Number == i) return a["name"]?.AsString(); } return null;
        }

        void Pages()
        {
            bool open = keeper.Hud != null && keeper.Hud.MenuOpen; if (open == page) return; page = open; if (chart == null) chart = FindAnyObjectByType<MapScreen>(); bool was = map; map = open && chart != null && chart.Up;
            if (begun) { if (map || was) SoundBook.Play(open ? "act.map.open" : "act.map.shut"); else SoundBook.Play("act.page", open ? 1f : 0.6f); } begun = true;
        }

        /// <summary>Down off a ledge or a wall: louder the longer the fall. Coming down out of the air has its own (Soundscape.cs).</summary>
        void Fall(Walker w)
        {
            if (body == null) body = w.GetComponent<CharacterController>(); if (body == null || !body.enabled || !w.enabled || w.frozen || rig.Holding || w.Flying || w.riding != null) { aloft = 0f; return; }
            if (!body.isGrounded) { aloft += Time.deltaTime; return; } if (aloft > 0.3f) SoundBook.Play("act.land", Mathf.Clamp(aloft, 0.4f, 1f)); aloft = 0f;
        }

        /// <summary>While qi comes in to them (the motes of QiSigns.cs): now and then, softly, and the fuller it comes the sooner again. The breakthrough has its own.</summary>
        void Gather()
        {
            if (Time.time < qi) return; qi = Time.time + 1f; if (signs == null) signs = rig.walker.GetComponentInChildren<QiSigns>(); if (signs == null || signs.Showing < 0.15f) return;
            float much = Mathf.Clamp01(signs.Showing); if (SoundBook.Play("qi.gather", 0.5f + 0.5f * much)) qi = Time.time + Random.Range(7f, 13f) - 3f * much;
        }

        /// <summary>A secret opened: a lid, a latch. The website's find itself has its own sound already (Wonders.cs).</summary>
        void Found()
        {
            var f = Folk.Here; if (f == null) return; if (found == null) { found = f.Found; return; } if (f.Found == found) return; found = f.Found;
            var s = Sites.Here != null && found.Length > 0 ? Sites.Here.Find(found) : null; if (s != null && s.kind == "secret") SoundBook.Play("act.chest");
        }

        /// <summary>A leaf that begins to open, and one that comes to. A shop's front has boards and no leaves: nothing swings there. A great building's leaves hang at its several ways in, and the nearest of those is heard.</summary>
        void Doors(Vector3 you)
        {
            foreach (var d in Doorway.All)
            {
                var at = d.DoorAt; if (d.leaves.Length == 0 && !Way(d, you, out at)) continue; float was; bool known = ajar.TryGetValue(d, out was);
                if ((at - you).sqrMagnitude > 400f) { if (known) ajar.Remove(d); continue; }
                float now = d.Ajar; ajar[d] = now; if (!known || Time.time < doorNext) continue; // a street of doors does not creak all the way down
                float voice = 0.9f + 0.2f * Mathf.Repeat(d.seed * 0.37f, 1f); // each door its own
                string what = was <= 0f && now > 0f ? "door.open" : was > 0f && now <= 0f ? "door.shut" : null;
                if (what != null && SoundBook.At(what, at + Vector3.up, SoundBook.Rank.Place, 1f, voice, null, true)) doorNext = Time.time + 1.5f;
            }
            if (ajar.Count == 0) return; gone.Clear(); foreach (var d in ajar.Keys) if (d == null) gone.Add(d); foreach (var d in gone) ajar.Remove(d);
        }

        static bool Way(Doorway d, Vector3 you, out Vector3 at)
        {
            at = you; float best = float.MaxValue; foreach (var w in d.ways) { if (w.leaves == null || w.leaves.Length == 0 || w.at == null) continue; float far = (w.at.position - you).sqrMagnitude; if (far < best) { best = far; at = w.at.position; } } return best < float.MaxValue;
        }
    }
}
