// The words at the foot and the head of the screen (-only promptlook). Three things: the prompt of each kind is whole on the screen at letters of
// every size and lies over nothing else that is written; messages told at once are each there long enough to be read; and where two things can be
// used from one spot, the use key does what the line that is shown says. Play it with a cultivator who is counted in the Foothills, on a save that
// may be changed: the use key is really pressed. No text size is kept: only the page's measure is changed, and it is put back.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PromptLookPart() { More["promptlook"] = t => t.PromptLookRun(); }

        const string LookLand = "azureFoothills";

        /// <summary>The words of the prompt as they are shown now, or "". The prompt is the one that hangs from the middle of the foot.</summary>
        Text FootText(Vector2 anchor)
        {
            foreach (Transform c in k.Hud.Root) { var t = c.GetComponent<Text>(); if (t != null && c.GetComponent<BackdropFollow>() != null && ((RectTransform)c).anchorMin == anchor) return t; }
            return null;
        }
        string PromptNow() { var t = FootText(new Vector2(0.5f, 0f)); return t != null && t.gameObject.activeInHierarchy ? t.text : ""; }
        string PlainWords(string s) { return System.Text.RegularExpressions.Regex.Replace(s ?? "", "<[^>]*>", "").Replace("\n", " / "); }

        /// <summary>Where the letters of a line are really drawn, in dots of the screen. False where none are.</summary>
        static bool InkRect(Text t, out Rect r)
        {
            r = default(Rect); if (t == null || !t.isActiveAndEnabled || t.text.Length == 0) return false; var v = t.cachedTextGenerator.verts; float dot = 1f / t.pixelsPerUnit, x0 = float.MaxValue, y0 = float.MaxValue, x1 = float.MinValue, y1 = float.MinValue;
            for (int i = 0; i + 3 < v.Count; i += 4)
            {
                if (Mathf.Abs((v[i].position.x - v[i + 2].position.x) * (v[i].position.y - v[i + 2].position.y)) < 0.01f) continue; // a blank
                for (int j = 0; j < 4; j++) { var p = t.transform.TransformPoint(v[i + j].position * dot); x0 = Mathf.Min(x0, p.x); y0 = Mathf.Min(y0, p.y); x1 = Mathf.Max(x1, p.x); y1 = Mathf.Max(y1, p.y); }
            }
            if (x0 >= x1) return false; r = Rect.MinMaxRect(x0, y0, x1, y1); return true;
        }
        static Rect Corners(RectTransform t) { var c = new Vector3[4]; t.GetWorldCorners(c); return Rect.MinMaxRect(c[0].x, c[0].y, c[2].x, c[2].y); }

        /// <summary>Everything the compass draws.</summary>
        List<Rect> CompassRects()
        {
            var all = new List<Rect>(); var c = k.Hud.Root.Find("Compass"); if (c == null || !c.gameObject.activeInHierarchy) return all;
            foreach (var g in c.GetComponentsInChildren<Graphic>()) { if (!g.isActiveAndEnabled) continue; var t = g as Text; Rect r; if (t != null) { if (InkRect(t, out r)) all.Add(r); } else all.Add(Corners(g.rectTransform)); }
            return all;
        }

        /// <summary>What is wrong with the words on the screen now, or "". `wanted`: the prompt has to be there (not so for the mount, which is told in the line of keys).</summary>
        string Lies(bool wanted)
        {
            string bad = ""; var names = new List<string>(); var rects = new List<Rect>();
            foreach (var one in new[] { ("the prompt", FootText(new Vector2(0.5f, 0f))), ("the toast", FootText(new Vector2(0.5f, 1f))), ("the line of keys", k.Hud.Root.Cast<Transform>().Select(c => c.GetComponent<Text>()).FirstOrDefault(t => t != null && t.text.Length > 0 && ((RectTransform)t.transform).anchorMin == Vector2.zero && t.text == k.Hud.Helped)) })
            {
                Rect r; if (!InkRect(one.Item2, out r)) continue; names.Add(one.Item1); rects.Add(r);
                if (r.xMin < 0f || r.yMin < 0f || r.xMax > Screen.width || r.yMax > Screen.height) bad += " " + one.Item1 + " runs off the screen (" + r.xMin.ToString("0") + "," + r.yMin.ToString("0") + " to " + r.xMax.ToString("0") + "," + r.yMax.ToString("0") + " of " + Screen.width + " by " + Screen.height + ");";
                var wash = one.Item2.GetComponent<BackdropFollow>();
                if (one.Item1 != "the line of keys" && wash != null && wash.backdrop != null) { var w_ = Corners((RectTransform)wash.backdrop.transform); if (r.xMin < w_.xMin - 0.5f || r.xMax > w_.xMax + 0.5f || r.yMin < w_.yMin - 0.5f || r.yMax > w_.yMax + 0.5f) bad += " " + one.Item1 + " reaches out of its wash;"; }
            }
            if (wanted && !names.Contains("the prompt")) bad += " no prompt is drawn;";
            for (int i = 0; i < rects.Count; i++) for (int j = i + 1; j < rects.Count; j++) if (rects[i].Overlaps(rects[j])) bad += " " + names[i] + " lies over " + names[j] + ";";
            var dial = CompassRects(); for (int i = 0; i < rects.Count; i++) if (dial.Any(d => d.Overlaps(rects[i]))) bad += " " + names[i] + " lies over the compass;";
            return bad;
        }

        /// <summary>Stood there: a short step is taken at once, a long one the way a ferry sets people down, with the ground waited for.</summary>
        IEnumerator StandBy_(Vector3 at, float yaw)
        {
            if (k.rig.follow != null) k.rig.follow.yaw = yaw;
            if (Vector3.Distance(w.transform.position, at) < 60f && !k.rig.Holding && Underground.Now == null) { w.Teleport(at + Vector3.up * 0.05f, yaw); yield return new WaitForSeconds(1.3f); }
            else yield return Put(at, yaw);
        }
        static float YawTo(Vector3 from, Vector3 to) { var d = to - from; return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
        static float Level_(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        IEnumerator PromptLookRun()
        {
            Keys(); k.Hud.CloseAll(); float hourWas = k.clock.hour; k.clock.hour = 10f; var mount = k.rig.mount; Vector3 mountAt = mount != null ? mount.transform.position : Vector3.zero; var mountTurn = mount != null ? mount.transform.rotation : Quaternion.identity;
            var gate = k.Spot(LookLand, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK promptlook: the Foothills are not in this build, nothing was tried"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(LookLand) != null && Land.Of(LookLand).sites != null, 60f); Counted(LookLand, "promptlook");
            yield return PromptSizes(gate);
            yield return ManyTold(gate);
            yield return WhichWins(gate);
            if (mount != null && !mount.Ridden) mount.transform.SetPositionAndRotation(mountAt, mountTurn); k.clock.hour = hourWas; k.Hud.CloseAll();
        }

        // ------------------------------------------------------------ one of each kind, at three sizes of letters

        IEnumerator PromptSizes(NamedPlace gate)
        {
            var scaler = k.Hud.GetComponentInChildren<CanvasScaler>(); var was = scaler.referenceResolution;
            foreach (string kind in new[] { "seat", "herb or ore", "bench", "person", "secret or landmark", "ferry", "mount" })
            {
                k.Hud.CloseAll(); string words = ""; bool mounts = kind == "mount"; var tries = new List<(Vector3 at, float yaw)>();
                if (mounts)
                {
                    var m = k.rig.mount; if (m != null) { yield return StandBy_(gate.at, gate.facing); var by = gate.at + Quaternion.Euler(0f, gate.facing, 0f) * Vector3.right * 2.2f; m.ReturnTo(by, Quaternion.Euler(0f, gate.facing, 0f)); yield return new WaitForSeconds(1.5f); if (k.Hud.Helped.Contains(" ride ")) words = k.Hud.Helped; }
                }
                else
                {
                    if (kind == "ferry") yield return FerryPlaces(tries);
                    else
                    {
                        yield return StandBy_(gate.at, gate.facing); var land = Land.Of(LookLand);
                        if (kind == "person") foreach (var p in Folk.Places(LookLand)) tries.Add((p.Value + new Vector3(0f, 0.3f, 1.4f), 180f));
                        else if (land != null && land.sites != null) foreach (var s in land.sites.sites)
                            if (kind == "seat" && s.kind == "seat" || kind == "herb or ore" && (s.kind == "herb" || s.kind == "ore") || kind == "bench" && s.kind == "bench" || kind == "secret or landmark" && (s.kind == "secret" || s.kind == "landmark")) tries.Add((s.stand, s.yaw));
                        tries = tries.OrderBy(t => Level_(t.at, gate.at)).ToList();
                    }
                    for (int i = 0; i < tries.Count && i < 5 && words.Length == 0; i++) { yield return StandBy_(tries[i].at, tries[i].yaw); yield return Until(() => PromptNow().Length > 0, 5f); words = PromptNow(); }
                }
                if (words.Length == 0) { said.Add("LOOK promptlook: no " + kind + (mounts ? " was offered in the line of keys" : " showed a prompt (" + tries.Count + " places)") + ", so it was not measured"); continue; }
                foreach (float letters in new[] { 1f, 1.25f, 1.6f })
                {
                    scaler.referenceResolution = new Vector2(1920, 1080) / letters; yield return null;
                    k.Hud.Toast("A message of the longest sort, told while the line stands at the foot: what was found, what it gives, and what may be done about it before the day is out.", 6f);
                    yield return new WaitForSecondsRealtime(0.8f); var shown = mounts ? k.Hud.Helped : PromptNow(); var bad = shown.Length == 0 ? " the line went away;" : Lies(!mounts);
                    Say(bad.Length == 0, "promptlook: " + kind + " at " + (letters * 100f).ToString("0") + "%, \"" + PlainWords(shown) + "\"" + (CompassRects().Count == 0 ? " (no compass was up)" : "") + (bad.Length > 0 ? ":" + bad : ""));
                    yield return Shot("promptlook-" + kind.Replace(' ', '-') + "-" + (letters * 100f).ToString("0"));
                }
                scaler.referenceResolution = was; k.Hud.Toast("", 0f); yield return null;
            }
            scaler.referenceResolution = was;
        }

        /// <summary>Landings to stand at: of the tiles that are in, and else of the lands where one is named.</summary>
        IEnumerator FerryPlaces(List<(Vector3, float)> into)
        {
            foreach (var p in k.places.Where(q => !q.underground && (q.title.Contains("Landing") || q.title.Contains("Ferry"))).Take(4).ToArray())
            {
                yield return Put(p.at, p.facing); yield return Until(() => Ferry.All.Any(f => Level_(f.transform.position, p.at) < 80f), 8f);
                var near = Ferry.All.Where(f => Level_(f.transform.position, p.at) < 80f).OrderBy(f => Level_(f.transform.position, p.at)).FirstOrDefault(); if (near != null) { into.Add((near.transform.position, p.facing)); yield break; }
            }
            foreach (var f in Ferry.All.Take(3)) into.Add((f.transform.position, f.transform.eulerAngles.y));
        }

        // ------------------------------------------------------------ several messages at once

        IEnumerator ManyTold(NamedPlace gate)
        {
            k.Hud.CloseAll(); yield return StandBy_(gate.at, gate.facing); yield return Until(() => k.Hud.Toasted.Length == 0, 20f);
            string found = "The Sword-Testing Stone. Cut by a thousand students and never once split, it still hums when a blade is drawn near it, and the Dao of the Sword takes something from that.", done = "A task is done: water carried to the elder by the gate.", saved = "Saved to this PC.";
            var asked = new[] { (found, Mathf.Clamp(2.5f + found.Length * 0.055f, 4f, 18f)), (done, 6f), (saved, 5f) };
            var stood = new Dictionary<string, float>(); float all = 4f; foreach (var a in asked) { stood[a.Item1] = 0f; all += a.Item2; }
            float began = Time.unscaledTime, quiet = 0f; int next = 0;
            while (Time.unscaledTime - began < all && (next < asked.Length || quiet < 2f))
            {
                if (next < asked.Length && Time.unscaledTime - began >= next * 0.3f) { k.Hud.Toast(asked[next].Item1, asked[next].Item2); next++; }
                yield return null; var on = k.Hud.Toasted; if (on.Length == 0) quiet += Time.unscaledDeltaTime; else { quiet = 0f; if (stood.ContainsKey(on)) stood[on] += Time.unscaledDeltaTime; }
            }
            string never = "";
            for (int i = 0; i < asked.Length; i++)
            {
                float had = stood[asked[i].Item1]; said.Add("LOOK promptlook: message " + (i + 1) + " of " + asked.Length + " (" + asked[i].Item1.Length + " letters) was asked for " + asked[i].Item2.ToString("0.0") + " s and stood " + had.ToString("0.00") + " s" + (had < asked[i].Item2 * 0.9f ? ": covered, and " + (had < 1f ? "never readable" : "cut short and did not come back") : ""));
                if (had < 1f) never += " \"" + asked[i].Item1 + "\" (" + had.ToString("0.00") + " s);";
            }
            Say(never.Length == 0, "promptlook: of three messages told within a second, " + (never.Length == 0 ? "each stood for a second or more" : "these were never readable:" + never));

            // A prompt, the line of keys, and a message of two lines as a story tells it (a name, and under it what is said), all at once.
            var land = Land.Of(LookLand); var seats = land != null && land.sites != null ? land.sites.sites.Where(s => s.kind == "seat").OrderBy(s => Level_(s.stand, gate.at)).Take(3).ToArray() : new Sites.Site[0];
            foreach (var s in seats) { yield return StandBy_(s.stand, s.yaw); yield return Until(() => PromptNow().Length > 0, 5f); if (PromptNow().Length > 0) break; }
            if (PromptNow().Length == 0) { said.Add("LOOK promptlook: no seat showed a prompt, so the four were not tried together"); yield break; }
            k.Hud.Toast("<b>Old Gatekeeper</b>\nThe road was quiet when I was your age. Now the carts come at all hours, and nobody stops to drink the tea I leave out for them.", 8f); yield return new WaitForSecondsRealtime(0.8f);
            var bad = k.Hud.Toasted.Length == 0 ? " the message is not there;" : Lies(true); if (k.Hud.Helped.Length == 0) bad += " the line of keys is not there;";
            Say(bad.Length == 0, "promptlook: a prompt, a story's two lines at the head and the line of keys together" + (bad.Length > 0 ? ":" + bad : ", none lies over another")); yield return Shot("promptlook-together");
            if (!Stories.Speaking) said.Add("LOOK promptlook: no story was asking anything there, so a story's own asking line was not tried (it takes the prompt's place; what it tells takes the toast's)");
        }

        // ------------------------------------------------------------ which of two wins

        struct Thing_ { public string kind, what; public Vector3 at; public float reach; }

        /// <summary>Who says that the line at the foot is theirs.</summary>
        List<string> Claims()
        {
            var c = new List<string>(); string words = PlainWords(PromptNow());
            if (words.Length == 0) { if (k.Hud.Helped.Contains(" ride ")) c.Add("mount"); return c; }
            if (words.Contains("Take the boat")) c.Add("ferry");
            if (Rides.Says) c.Add("ride"); else if (Errand.Says) c.Add("errand");
            if (AbodeHome.Says) c.Add("home");
            if (Hunts.Here != null && Hunts.Here.Says) c.Add("hunt");
            if (Acts.Here != null && Acts.Here.Says) c.Add("work");
            if (Folk.Here != null && Folk.Here.Says && (Folk.Here.Line.Length == 0 || words.Contains(PlainWords(Folk.Here.Line)))) c.Add("folk");
            if (Wonders.Here != null && Wonders.Here.Offered.Length > 0 && words.Contains(Wonders.Here.Offered)) c.Add("wonder");
            if (Rest.Says) c.Add("seat");
            if (Peek.Says) c.Add("peek");
            return c;
        }

        IEnumerator WhichWins(NamedPlace gate)
        {
            int tried = 0; var seen = new Dictionary<string, int>();
            var village = k.places.Where(p => p.region == LookLand && p.id.StartsWith("town:", StringComparison.Ordinal) && !p.underground).FirstOrDefault() ?? k.places.FirstOrDefault(p => p.id.StartsWith("town:", StringComparison.Ordinal) && !p.underground);
            if (village == null) said.Add("LOOK promptlook: no village is named in this build, so only Cloudrest was searched");
            foreach (var town in new[] { gate, village })
            {
                if (town == null) continue;
                yield return Put(town.at, town.facing); yield return new WaitForSeconds(4f); var land = Land.Now; if (land == null) continue;
                var people = new List<Thing_>(); var others = new List<Thing_>(); Vector3 mid = w.transform.position;
                if (Folk.Here != null) foreach (var p in Folk.Here.People) if (p.go != null && Level_(p.at, mid) < 90f) people.Add(new Thing_ { kind = "person", what = p.id, at = p.at, reach = 2.6f });
                if (land.crowd != null && land.crowd.people != null) for (int i = 0; i < land.crowd.people.Length && people.Count < 60; i++) { var at = land.crowd.Where(i); if (Level_(at, mid) < 70f && land.crowd.Shown(i) != null) people.Add(new Thing_ { kind = "person", what = "passer " + i, at = at, reach = 2.1f }); }
                if (land.sites != null) foreach (var s in land.sites.sites) if (Level_(s.stand, mid) < 120f && (s.kind == "seat" || s.kind == "bench" || s.kind == "herb")) others.Add(new Thing_ { kind = s.kind, what = s.id, at = s.stand, reach = 2.1f });
                foreach (var p in people) { Rest.Seat seat; if (Rest.Near(p.at, 2.6f, out seat)) others.Add(new Thing_ { kind = "stool or bench", what = seat.kind, at = seat.at - Vector3.up * (seat.at.y - seat.floor) + seat.face * 0.4f, reach = 1f }); }
                foreach (var st in StreetThings.All) if (st != null) foreach (var one in st.things) if (one.words.StartsWith("stall", StringComparison.Ordinal) && Level_(one.at, mid) < 90f) others.Add(new Thing_ { kind = "stall", what = one.words, at = one.at, reach = 1.6f });
                foreach (var f in Ferry.All) if (Level_(f.transform.position, mid) < 150f) others.Add(new Thing_ { kind = "ferry", what = f.where, at = f.transform.position, reach = 2.4f });

                // The pairs: somebody and something close by them.
                var pairs = new List<(Thing_ a, Thing_ b)>(); var taken = new Dictionary<string, int>();
                foreach (var o in others) foreach (var p in people.Where(q => Level_(q.at, o.at) < q.reach + o.reach - 0.4f && Mathf.Abs(q.at.y - o.at.y) < 1.5f).OrderBy(q => Level_(q.at, o.at)).Take(1)) { int n; taken.TryGetValue(o.kind, out n); if (n < 2) { taken[o.kind] = n + 1; pairs.Add((p, o)); } }
                // And the mount, brought up beside a door and beside somebody.
                var door = Doorway.All.Where(d => d != null && d.kind == Doorway.Kind.Home && !d.Great && Level_(d.DoorAt, mid) < 90f).OrderBy(d => Level_(d.DoorAt, mid)).FirstOrDefault();
                if (door != null) { var out_ = door.DoorAt - door.transform.position; out_.y = 0f; pairs.Add((new Thing_ { kind = "door", what = door.title, at = door.DoorAt + out_.normalized * 0.9f, reach = 1.6f }, new Thing_ { kind = "mount", what = "beside it", at = Vector3.zero, reach = 4f })); }
                if (people.Count > 0) pairs.Add((people[0], new Thing_ { kind = "mount", what = "beside them", at = Vector3.zero, reach = 4f }));

                foreach (var pair in pairs.Take(9))
                {
                    var a = pair.a; var b = pair.b; bool mounts = b.kind == "mount"; k.Hud.CloseAll(); var m = k.rig.mount; if (mounts && m == null) continue;
                    var at = mounts ? (a.kind == "door" ? a.at : a.at + new Vector3(0f, 0.1f, 1.3f)) : Vector3.Lerp(a.at, b.at, 0.5f);
                    yield return StandBy_(at, YawTo(at, a.kind == "door" ? door.DoorAt : a.at));
                    if (mounts) { m.ReturnTo(w.transform.position - w.transform.right * 2.4f, w.transform.rotation); yield return new WaitForSeconds(1f); b.at = m.transform.position; }
                    yield return new WaitForSeconds(1f);
                    var me = w.transform.position; string both = a.kind + " (" + a.what + ") and " + b.kind + " (" + b.what + ")";
                    if (Level_(me, a.at) > a.reach + 0.3f || Level_(me, b.at) > b.reach + 0.3f) continue; // not both within reach from there after all
                    yield return Until(() => k.Hud.Toasted.Length == 0, 15f);
                    var claims = Claims(); string line = PromptNow(), shows = line.Length > 0 ? PlainWords(line) : claims.Contains("mount") ? "(line of keys) ride" : "";
                    bool keyed = claims.Contains("mount") || line.StartsWith("<b>" + k.rig.controls.Label(k.rig.controls.Interact) + " ", StringComparison.Ordinal);
                    if (!keyed) continue; // nothing is offered to the key here
                    tried++; int peeked = Peek.Here != null ? Peek.Here.Looked : 0, struck = Wonders.Here != null ? Wonders.Here.Strikes : 0; bool drawn = w.Drawn; string did = ""; bool sailed = false;
                    var from = w.transform.position; yield return Press(Key.E, 0.2f); float till = Time.realtimeSinceStartup + 4f;
                    while (Time.realtimeSinceStartup < till && did.Length == 0)
                    {
                        if (w.riding != null) did = "mount"; else if (m != null && m.Coming) did = "mount called"; else if (Ferry.Sailing) { did = claims.Contains("ride") ? "ride" : "ferry"; sailed = true; } else if (Rest.Seated) did = "seat";
                        else if (Acts.Working) did = "work"; else if (Wonders.Here != null && Wonders.Here.Strikes > struck) did = "wonder"; else if (w.Drawn != drawn) did = "hunt"; else if (Peek.Here != null && Peek.Here.Looked > peeked) did = "peek";
                        else if (Folk.Here != null && (Folk.Here.PageOpen || Folk.Here.Spoke.Length > 0)) did = "folk"; else if (k.Hud.MenuOpen) did = claims.Contains("home") ? "home" : "work";
                        else if (k.Hud.Toasted.Length > 0) did = "words at the head";
                        yield return null;
                    }
                    int count; seen.TryGetValue(a.kind + "+" + b.kind, out count); seen[a.kind + "+" + b.kind] = count + 1;
                    string told = "promptlook: " + both + ": the line was \"" + shows + "\" (" + string.Join(" and ", claims) + "), the key did: " + (did.Length > 0 ? did + (did == "words at the head" ? " \"" + PlainWords(k.Hud.Toasted) + "\"" : "") : "nothing");
                    if (did.Length == 0 && claims.Contains("errand")) said.Add("LOOK " + told + " (what a piece of an errand does cannot be seen from here)");
                    else if (did.Length == 0) Say(false, told);
                    else if (claims.Count != 1) said.Add("LOOK " + told + " (" + (claims.Count == 0 ? "nobody owns that line" : "more than one claims that line") + ": judge by the picture)");
                    else if (did == "words at the head") said.Add("LOOK " + told);
                    else Say(did == claims[0], told);
                    yield return Shot("promptlook-wins-" + tried);
                    // Up, off and back again.
                    k.Hud.CloseAll(); if (sailed) yield return Until(() => !Ferry.Sailing, 120f); if (w.riding != null) w.riding.Leave();
                    if (Rest.Seated || Acts.Working) { w.steerTo = w.transform.position - w.transform.forward * 4f; yield return Until(() => !Rest.Seated && !Acts.Working, 6f); w.steerTo = null; }
                    if (sailed) yield return Put(town.at, town.facing);
                }
            }
            if (tried < 6) said.Add("LOOK promptlook: only " + tried + " places were found where two things could be used and a key was offered; six were wanted (" + string.Join(", ", seen.Keys) + ")");
            else said.Add("LOOK promptlook: " + tried + " places with two things were tried: " + string.Join(", ", seen.Select(p => p.Key + " x" + p.Value)));
        }
    }
}
