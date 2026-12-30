// Work offered at a new place that has no page of recipes of its own: mining, cutting wood, fishing, and seeing to one's fields. What is
// begun there is never a work of its own. It is one of the land's own veins, trees or banks, or a bed of the player's own, and goes by
// that one's id, as a seam in a mine does (Acts.Seam). So the engine counts the two as one: the same level, tool, time and yield, and what
// comes away in the hand first is had once in three days, here or there. It ends when they walk away.
//
// A line is only ever let down into water that is there. Where none lies near enough, the compass shows the way down to a shore of the same
// place, if one can walk to it, and the key fishes there; and else the land's nearest bank.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class LentWork
    {
        /// <summary>Each craft that is lent, and the kind of place it is lent from.</summary>
        static readonly string[,] Gathers = { { "mining", "ore" }, { "woodcutting", "wood" }, { "fishing", "fish" }, { "farming", "field" } };

        /// <summary>Fishing offered in a land that has no bank to lead to: its button is shown only where water lies near.</summary>
        static readonly string[] OnlyByWater = { "cloudpiercer:sunkenStream.bank" };

        /// <summary>How far they may walk from where they asked, to stand by the water.</summary>
        const float Steps = 6f;

        /// <summary>Where the last press led instead, for the check, or empty.</summary>
        public static string Led { get; private set; } = "";

        /// <summary>The shore below that the last press led to, and the way there on foot, for the check; null when it led to none.</summary>
        public static Sites.Site Shore { get; private set; }
        public static readonly List<Vector3> ShoreWay = new List<Vector3>();
        static string shoreIn = "";

        /// <summary>The shore they were led down to, as long as they are about it (Acts.Find).</summary>
        public static Sites.Site ShoreBy(Vector3 you)
        {
            if (Shore != null && (shoreIn != TileStreamer.HereId || Vector3.Distance(Shore.stand, you) > 2f * Down)) Shore = null; return Shore;
        }

        static readonly List<Sites.Site> lent = new List<Sites.Site>(); static GameObject bed;

        public static string KindOf(string craft) { for (int i = 0; i < Gathers.GetLength(0); i++) if (Gathers[i, 0] == craft) return Gathers[i, 1]; return ""; }

        /// <summary>This very site was made here, and is not the land's own.</summary>
        public static bool Is(Sites.Site s) { return s != null && lent.Contains(s); }

        /// <summary>A button that would lead to nothing (Folk.Open).</summary>
        public static bool Hidden(string thing, string button, Vector3 you)
        {
            int end = thing.IndexOf('@'); if (end >= 0) thing = thing.Substring(0, end);
            if (!button.StartsWith("work:", StringComparison.Ordinal) || Array.IndexOf(OnlyByWater, thing) < 0) return false;
            Vector3 stand; float yaw; return !Water(you, 0f, out stand, out yaw);
        }

        /// <summary>What can be done for this craft where they stand, the nearest of the land's own first. Empty where they were led elsewhere.</summary>
        public static List<Sites.Site> For(SaveKeeper keeper, Sites.Site asked)
        {
            lent.Clear(); Led = ""; Shore = null; string kind = KindOf(asked.look); var here = Sites.Here; var land = TileStreamer.HereId; float yaw = asked.yaw; Vector3 at, stand = asked.stand;
            if (kind == "field")
            {
                var turn = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; at = stand + turn * FieldBed.Reach; Vector3 floor; if (HandWork.Floor(at, out floor)) at = floor;
                lent.Add(new Sites.Site { id = "field_azureFoothills_" + Bed(keeper), kind = "bench", look = "farming", name = "your field", at = at, stand = stand, yaw = yaw, room = 1f, way = new Vector3[0] });
                return new List<Sites.Site>(lent);
            }
            var own = new List<Sites.Site>(); if (here != null) foreach (var s in here.sites) if (s.kind == kind) own.Add(s);
            own.Sort((a, b) => (a.stand - stand).sqrMagnitude.CompareTo((b.stand - stand).sqrMagnitude));
            if (kind == "fish")
            {
                var bank = own.Count > 0 ? own[0] : null;
                if (!Water(stand, yaw, out stand, out yaw)) { if (bank != null && !Below(keeper, bank, asked.stand, land)) Lead(keeper, bank, land); return new List<Sites.Site>(); }
                // By the land's own bank it bears that name, anywhere else the name of the place they are at.
                string name = bank != null && (bank.stand - stand).sqrMagnitude < 25f * 25f ? bank.name : About(keeper, stand, land, 60f)?.title ?? "";
                Lend(new Sites.Site { id = bank != null ? bank.id : "fish_" + land + "_0", kind = "fish", look = bank != null ? bank.look : "stream", name = name }, stand + Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * 2f, stand, yaw);
                return new List<Sites.Site>(lent);
            }
            at = kind == "ore" ? Rock(stand, ref yaw) : Clear(stand, ref yaw);
            var had = new HashSet<string>(); foreach (var q in own) if (had.Add(q.look)) Lend(q, at, stand, yaw); // one of each ore or wood: whether they may take it, the engine says
            return new List<Sites.Site>(lent);
        }

        static void Lend(Sites.Site q, Vector3 at, Vector3 stand, float yaw)
        {
            lent.Add(new Sites.Site { id = q.id, kind = q.kind, look = q.look, name = q.name, at = at, stand = stand, yaw = yaw, room = 1f, way = new Vector3[0] });
        }

        /// <summary>The bed to see to first: a ripe one, then an empty one, then the first.</summary>
        static int Bed(SaveKeeper keeper)
        {
            var all = keeper.Engine.View?["place"]?["fields"]; if (all == null || !all.IsArray) return 0; int empty = -1;
            for (int i = 0; i < all.Items.Count; i++)
            {
                string look = all.Items[i]["look"].AsString() ?? ""; if (look.Length > 0 && all.Items[i]["part"].Number >= 1.0) return i; if (look.Length == 0 && empty < 0) empty = i;
            }
            return Mathf.Max(0, empty);
        }

        // ------------------------------------------------------------ where the hands do it

        static Vector3 Way(float yaw) { return Quaternion.Euler(0f, yaw, 0f) * Vector3.forward; }
        /// <summary>First straight on, then ever further to both sides.</summary>
        static float Aside(int i, float step) { return (i + 1) / 2 * step * ((i & 1) == 0 ? 1f : -1f); }

        /// <summary>Rock or a wall within a pick's length, and else the ground before them.</summary>
        static Vector3 Rock(Vector3 stand, ref float yaw)
        {
            RaycastHit hit;
            for (int i = 0; i < 12; i++)
            {
                float a = yaw + Aside(i, 30f);
                if (Physics.Raycast(stand + Vector3.up * 0.7f, Way(a), out hit, 1.7f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && !(hit.collider is CharacterController) && Mathf.Abs(hit.normal.y) < 0.8f && hit.distance > 0.5f) { yaw = a; return hit.point; }
            }
            return Clear(stand, ref yaw) + Vector3.up * 0.12f;
        }

        /// <summary>Free ground a step before them, not on the feet of whoever offered it.</summary>
        static Vector3 Clear(Vector3 stand, ref float yaw)
        {
            Vector3 floor;
            for (int i = 0; i < 12; i++) { float a = yaw + Aside(i, 30f); if (HandWork.Floor(stand + Way(a), out floor) && Mathf.Abs(floor.y - stand.y) < 0.4f && HandWork.Room(floor)) { yaw = a; return floor; } }
            return HandWork.Floor(stand + Way(yaw), out floor) ? floor : stand + Way(yaw);
        }

        /// <summary>A dry spot within a few steps from which a line reaches water, and the way to face there.</summary>
        static bool Water(Vector3 from, float yaw, out Vector3 stand, out float face)
        {
            for (int ring = 0; ring * 2f <= Steps; ring++)
                for (int i = 0; i < (ring == 0 ? 1 : 12); i++)
                {
                    var p = from + Way(yaw + Aside(i, 30f)) * (ring * 2f); bool hot;
                    if (ring > 0)
                    {
                        Vector3 floor; if (!HandWork.Floor(p, out floor) || Mathf.Abs(floor.y - from.y) > 1f || !HandWork.Room(floor)) continue; p = floor;
                        if (Physics.Linecast(from + Vector3.up * 0.9f, p + Vector3.up * 0.9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) continue;
                    }
                    if (Waters.Over(p, out hot) > p.y - 0.02f) continue;
                    if (Faces(p, yaw, 6f, out face)) { stand = p; return true; }
                }
            stand = from; face = yaw; return false;
        }

        /// <summary>The way to face from there for a cast into water no further below than that.</summary>
        static bool Faces(Vector3 p, float yaw, float below, out float face)
        {
            for (int k = 0; k < 24; k++) { face = yaw + Aside(k, 15f); if (Reaches(p, face, below)) return true; }
            face = yaw; return false;
        }

        /// <summary>Whether a cast that way falls into water, by the rule of the cast itself (WaterScene.Aim), with nothing in between.</summary>
        static bool Reaches(Vector3 p, float yaw, float below)
        {
            for (float d = 2.5f; d <= 8.5f; d += 1.5f)
            {
                var q = p + Way(yaw) * d; bool hot; float over = Waters.Over(q, out hot); if (hot || over < p.y - below || over > p.y + 0.4f) continue;
                Vector3 floor; if (HandWork.Floor(q, out floor, over - q.y + 0.5f, 8f) && floor.y > over - 0.12f) continue;
                q.y = over + 0.1f; if (!Physics.Linecast(p + Vector3.up * 1.5f, q, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return true;
            }
            return false;
        }

        // ------------------------------------------------------------ a shore of the same place, further down

        /// <summary>How far off a shore below is looked for, how much lower it lies at the least, and how high above its water one stands there.</summary>
        const float Down = 20f, Lower = 2f, Bank = 1.2f;
        const int Side = 2 * (int)Down + 1;

        /// <summary>A place on a ledge over its own water (the Green Eye): the nearest shore one can walk down to goes on the compass, under the place's name, and is a bank like any other while they are about it.</summary>
        static bool Below(SaveKeeper keeper, Sites.Site bank, Vector3 from, string land)
        {
            Vector3 stand; float face; if (!WayDown(from, out stand, out face)) return false;
            var of = About(keeper, stand, land, Down); var compass = UnityEngine.Object.FindAnyObjectByType<Compass>(); if (of == null || compass == null) return false;
            Led = bank.id; shoreIn = land; Shore = new Sites.Site { id = bank.id, kind = bank.kind, look = bank.look, name = of.title, at = stand + Way(face) * 2f, stand = stand, yaw = face, room = 1f, way = new Vector3[0] };
            compass.Mark(new MapMark { region = land, id = of.id, title = of.title, kind = MapKind, east = -stand.x, north = -stand.z, state = MarkState.Found }, stand.y, Compass.Close); return true;
        }

        /// <summary>The nearest named place of the land about a point, or null.</summary>
        static NamedPlace About(SaveKeeper keeper, Vector3 stand, string land, float within)
        {
            NamedPlace of = null; foreach (var p in keeper.places)
            {
                if (p.region != land || p.underground || string.IsNullOrEmpty(p.title)) continue;
                var d = p.at - stand; d.y = 0f; if (d.magnitude < within) { within = d.magnitude; of = p; }
            }
            return of;
        }

        /// <summary>From where they stand over ground and stairs a walker can take, a metre at a time, to the first dry spot by water well below them.</summary>
        static bool WayDown(Vector3 from, out Vector3 stand, out float face)
        {
            stand = from; face = 0f; ShoreWay.Clear(); bool hot, any = false;
            for (float x = -Down; x <= Down && !any; x += 2f) for (float z = -Down; z <= Down && !any; z += 2f) { float over = Waters.Over(from + new Vector3(x, 0f, z), out hot); any = !hot && over > from.y - 60f && over < from.y - Lower + 0.4f; }
            if (!any) return false;
            var at = new Vector3[Side * Side]; var came = new int[Side * Side]; for (int i = 0; i < came.Length; i++) came[i] = -1;
            int half = Side / 2, first = half * Side + half; at[first] = from; came[first] = first; var next = new Queue<int>(); next.Enqueue(first);
            while (next.Count > 0)
            {
                int c = next.Dequeue(), cx = c % Side, cz = c / Side; var p = at[c];
                if (p.y < from.y - Lower && Faces(p, 0f, Bank, out face)) { stand = p; for (int i = c; i != first; i = came[i]) ShoreWay.Insert(0, at[i]); return true; }
                for (int dz = -1; dz <= 1; dz++) for (int dx = -1; dx <= 1; dx++)
                {
                    int nx = cx + dx, nz = cz + dz, n = nz * Side + nx; if (nx < 0 || nz < 0 || nx >= Side || nz >= Side || came[n] >= 0 || (nx - half) * (nx - half) + (nz - half) * (nz - half) > half * half) continue;
                    Vector3 q = new Vector3(from.x + nx - half, p.y, from.z + nz - half), floor; if (!HandWork.Floor(q, out floor)) continue;
                    if (Mathf.Abs(floor.y - p.y) > (dx != 0 && dz != 0 ? 1.19f : 0.84f) + 0.2f || Waters.Over(floor, out hot) > floor.y - 0.02f || !HandWork.Room(floor)) continue; // forty degrees, and a stair's tread
                    if (Physics.Linecast(p + Vector3.up * 0.9f, floor + Vector3.up * 0.9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) continue;
                    at[n] = floor; came[n] = c; next.Enqueue(n);
                }
            }
            return false;
        }

        /// <summary>The nearest bank goes on the compass, as a place chosen on the map does, and its name is said.</summary>
        static void Lead(SaveKeeper keeper, Sites.Site bank, string land)
        {
            Led = bank.id; string name = bank.name.Length > 0 ? char.ToUpperInvariant(bank.name[0]) + bank.name.Substring(1) : ""; if (name.Length > 0) keeper.Hud.Toast(name + ".");
            var compass = UnityEngine.Object.FindAnyObjectByType<Compass>(); if (compass != null) compass.Mark(new MapMark { region = land, id = bank.id, title = name, kind = MapKind, east = -bank.stand.x, north = -bank.stand.z, state = MarkState.Found }, bank.stand.y);
        }
        const MarkKind MapKind = MarkKind.Wild;

        // ------------------------------------------------------------ a bed to kneel at

        /// <summary>The hands begin: away from the player's own plot, a bed is there to be sown.</summary>
        public static void Began(Sites.Site s)
        {
            Ended(); if (!Is(s) || s.look != "farming") return;
            bed = new GameObject("Field lent"); bed.transform.SetPositionAndRotation(s.at, Quaternion.Euler(0f, s.yaw, 0f)); bed.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("field bed", FieldBed.Soil); bed.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        public static void Ended() { if (bed != null) UnityEngine.Object.Destroy(bed); bed = null; }
    }
}
