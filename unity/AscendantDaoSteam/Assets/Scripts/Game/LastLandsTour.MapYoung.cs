// What the map tells a young cultivator (-only mapyoung): "Opens at <realm>" on the lands above them, with no journey offered there; and in a
// land walked into over its border, that they walked here and are still counted where they came from. It wants a cultivator who has not every
// land open: unity/tools/young-save.cjs makes one, and -account points at its folder.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MapYoungPart() { More["mapyoung"] = t => t.MapYoungRun(); }

        IEnumerator MapUp_(MapScreen map) { k.Hud.CloseAll(); yield return Until(() => !map.Loaded, 5f); yield return Press(Key.M, 0.3f); yield return Until(() => map.Showing, 15f); yield return new WaitForSecondsRealtime(1.5f); }
        IEnumerator MapDown_(MapScreen map) { k.Hud.CloseAll(); yield return Until(() => !map.Loaded, 5f); }
        /// <summary>Whether any line written over the map (not only on its card) holds these words.</summary>
        bool Written_(string words) { return k.Hud.Root.GetComponentsInChildren<Text>().Any(t => t.isActiveAndEnabled && t.text.Contains(words)); }

        IEnumerator MapYoungRun()
        {
            Keys(); k.Hud.CloseAll(); var map = k.GetComponent<MapScreen>(); var view = k.Engine.View != null ? k.Engine.View["map"] : null;
            if (map == null || view == null || !view.IsObject || k.Shared == null) { Say(false, "mapyoung: there is no map, or the engine tells nothing of it"); yield break; }
            int realm = (int)view["realm"].Number; var closed = k.Shared.RealmReq.Where(r => r.Value > realm).OrderBy(r => r.Value).Select(r => r.Key).ToList();
            if (closed.Count == 0) { said.Add("LOOK mapyoung: this cultivator has every land open, so nothing was tried: run with -account on the young save (unity/tools/young-save.cjs)"); yield break; }
            yield return ClosedLands(map, closed);
            yield return WalkedIn(map, realm);
        }

        string RealmOf_(string land) { int r = (int)k.Shared.RealmReq[land]; return r < k.Shared.RealmNames.Count ? k.Shared.RealmNames[r] : "a higher realm"; }
        string LandCalled_(string land) { string n; return k.Shared.RegionName.TryGetValue(land, out n) ? n : land; }

        IEnumerator ClosedLands(MapScreen map, List<string> closed)
        {
            yield return MapUp_(map); if (!map.Showing) { Say(false, "mapyoung: the map does not open"); yield break; }
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.Minus)); yield return new WaitForSecondsRealtime(3f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSecondsRealtime(1f);
            var built = closed.Where(l => k.Spot(l, SaveKeeper.Arrival) != null && map.Find(l, SaveKeeper.Arrival) != null).ToList();
            if (built.Count < closed.Count) said.Add("LOOK mapyoung: " + (closed.Count - built.Count) + " closed lands are not in this build, and the map says nothing of a realm for those");
            if (built.Count == 0) { said.Add("LOOK mapyoung: no closed land is in this build, so nothing of \"Opens at\" was tried"); yield return MapDown_(map); yield break; }
            // Under the names on the sheet: as many lines of each realm as there are closed lands of it.
            foreach (var group in built.GroupBy(l => RealmOf_(l)))
            {
                int shown = k.Hud.Root.GetComponentsInChildren<Text>().Count(t => t.isActiveAndEnabled && t.text.StartsWith("Opens at " + group.Key, StringComparison.Ordinal));
                Say(shown >= group.Count(), "mapyoung: \"Opens at " + group.Key + "\" is written under " + shown + " names on the whole map, for " + group.Count() + " closed lands (" + string.Join(", ", group.Select(l => LandCalled_(l))) + ")");
            }
            yield return Shot("mapyoung-closed-whole");
            foreach (var land in built)
            {
                map.To(map.Find(land, SaveKeeper.Arrival)); yield return new WaitForSecondsRealtime(3f); var words = map.Words;
                bool why = words.Contains("Opens at " + RealmOf_(land)) || words.Contains("It wants "), offers = words.Contains("By the array") || words.Contains("By road:") || words.Contains("Go to ") || words.Contains("Go there");
                Say(why && !offers, "mapyoung: the card of " + LandCalled_(land) + (why ? " says why it is closed" : " does not say why it is closed") + (offers ? " and offers the way there" : " and offers no journey") + ": " + words);
                yield return Shot("mapyoung-closed-" + land);
            }
            yield return MapDown_(map);
        }

        /// <summary>The card of a land itself, no place chosen: false when none of the sheet's lands is titled so.</summary>
        bool LandCard_(MapScreen map, string name)
        {
            for (int i = 0; i < 16; i++) { try { map.Choose(null, i); } catch (IndexOutOfRangeException) { map.Choose(null, -1); break; } if (map.Words.StartsWith(name, StringComparison.Ordinal)) return true; }
            return false;
        }

        /// <summary>A place where the one land ends and the other begins, along the straight way between their arrivals or beside it: a step this side and a step that.</summary>
        List<(Vector3 from, Vector3 to)> Borders_(string here, string there)
        {
            var found = new List<(Vector3, Vector3)>(); var a = k.Spot(here, SaveKeeper.Arrival); var b = k.Spot(there, SaveKeeper.Arrival); var world = TileStreamer.World; if (a == null || b == null || world == null) return found;
            var way = b.at - a.at; way.y = 0f; float far = way.magnitude; if (far < 1f) return found; way /= far; var side = Vector3.Cross(Vector3.up, way);
            foreach (float off in new[] { 0f, 60f, -60f, 160f, -160f, 320f, -320f })
            {
                string was = null; Vector3 last = a.at;
                for (float d = 0f; d <= far; d += 6f)
                {
                    var p = a.at + way * d + side * off; var on = world.LandAt(p);
                    if (was == here && on == there)
                    {
                        var from = last - way * 10f; var to = p + way * 14f; float h = world.CoarseHeight(from.x, from.z); if (!float.IsNaN(h) && world.LandAt(from) == here && world.LandAt(to) == there) { from.y = h + 1f; found.Add((from, to)); }
                        break;
                    }
                    was = on; last = p;
                }
            }
            return found;
        }

        IEnumerator Led_(Vector3 to, Func<bool> done, float seconds)
        {
            w.steerRun = true; float end = Time.realtimeSinceStartup + seconds;
            while (!done() && Time.realtimeSinceStartup < end) { var goal = to; goal.y = w.transform.position.y; w.steerTo = goal; yield return null; }
            w.steerTo = null; w.steerRun = false;
        }

        IEnumerator WalkedIn(MapScreen map, int realm)
        {
            var counts = k.Engine.View["map"]["here"].AsString(); var home = k.Spot(counts, SaveKeeper.Arrival);
            if (home == null) { said.Add("LOOK mapyoung: the land they are counted in (" + counts + ") has no arrival in this build, so no border was walked"); yield break; }
            yield return Put(home.at, home.facing); yield return Until(() => TileStreamer.HereId == counts, 30f);
            // Open lands first: a closed land's card says only that it is closed, and never that they walked there.
            var others = k.Shared.RealmReq.Keys.Where(l => l != counts && k.Spot(l, SaveKeeper.Arrival) != null).OrderBy(l => k.Shared.RealmReq[l] > realm).ThenBy(l => Level_(k.Spot(l, SaveKeeper.Arrival).at, home.at)).ToList();
            string there = null; (Vector3 from, Vector3 to) over = default((Vector3, Vector3)); int tried = 0;
            foreach (var land in others)
            {
                foreach (var b in Borders_(counts, land))
                {
                    if (tried >= 8) break; tried++;
                    yield return Put(b.from, YawTo(b.from, b.to)); if (TileStreamer.HereId != counts) continue;
                    yield return Led_(b.to, () => TileStreamer.HereId == land && Level_(w.transform.position, b.to) < 4f, 25f);
                    if (TileStreamer.HereId == land) { there = land; over = b; break; }
                }
                if (there != null || tried >= 8) break;
            }
            if (there == null) { said.Add("LOOK mapyoung: no border could be walked over from " + counts + " (" + tried + " places tried), so what the map says there was not tried"); yield break; }
            yield return new WaitForSeconds(2f); var now = k.Engine.View["map"]["here"].AsString(); Say(now == counts, "mapyoung: walked from " + counts + " into " + there + " on foot, and the save still counts them in " + now);
            yield return MapUp_(map); if (!map.Showing) { Say(false, "mapyoung: the map does not open there"); yield break; }
            string heading = "You walked here. Your cultivation still counts you in " + LandCalled_(counts) + ".";
            Say(Written_(heading), "mapyoung: over the border the map says \"" + heading + "\""); yield return Shot("mapyoung-walked-map");
            if (k.Shared.RealmReq[there] > realm) said.Add("LOOK mapyoung: " + LandCalled_(there) + " is closed to them, so its card says only that; what an open land's card says after walking in was not tried");
            else if (!LandCard_(map, LandCalled_(there))) Say(false, "mapyoung: no card of " + LandCalled_(there) + " could be opened");
            else
            {
                yield return Until(() => map.Words.Contains("You walked here"), 8f);
                Say(map.Words.Contains("You walked here, and your cultivation still counts you in " + LandCalled_(counts) + "."), "mapyoung: the card of " + LandCalled_(there) + " says it too: " + map.Words); yield return Shot("mapyoung-walked-card");
            }
            yield return MapDown_(map);
            yield return Led_(over.from, () => TileStreamer.HereId == counts && Level_(w.transform.position, over.from) < 4f, 40f);
            if (TileStreamer.HereId != counts) { said.Add("LOOK mapyoung: they could not walk back over the border, so it was not tried that the words go"); yield return Put(home.at, home.facing); yield break; }
            yield return new WaitForSeconds(1f); yield return MapUp_(map); if (!map.Showing) { Say(false, "mapyoung: the map does not open on the way back"); yield break; }
            Say(!Written_("You walked here"), "mapyoung: back over the border, \"You walked here\" is gone"); yield return Shot("mapyoung-back-map"); yield return MapDown_(map);
        }
    }
}
