// Loads that are seen to travel: a wagon beside the escort, a sledge with a cut stone on it, the letter cart, and the barrow that floats swinging
// on its line. Each is out while something certain is in hand. It goes at a walk along its line, waits when whoever goes with it is more than
// twelve metres behind, and stands where it arrives, until they are far off. Nothing of it is kept, nothing runs into it, and nothing is asked
// of the engine. `-nocarts` leaves all of it out.
// Written outside Unity, and neither compiled nor seen there yet.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One load. Its line is either points as the plans have them (east, north, east, north) or marks of its task; `beside`: so far to the right of that line.</summary>
        sealed class Cartage
        {
            public string task = "", shape = ""; public float[] points; public string[] marks; public float beside; public bool ox;
            public Transform go; public Beast beast; public ResourceRequest coming; public Vector3[] line; public float far, length;
        }

        readonly Cartage[] cartages =
        {
            // Out of the yard, round the four places of the task, down the lane and up the Frostpeak road to Mapleford.
            new Cartage { task = "redDust:ironAbacusHall.escort", shape = "wagon", beside = 2.2f, ox = true, points = new[] { 2687.04f, -608.13f, 2671.14f, -635.91f, 2678.72f, -593.67f, 2721.23f, -587.82f, 2664f, -592f, 2572f, -500f, 2532f, -492f, 2484f, -444f, 2530f, -370f, 2570f, -240f, 2590f, -90f, 2596.23f, 63.77f } },
            new Cartage { task = "kunlun:townRamstone.sledge", shape = "sledge", points = new[] { 7193.1f, 887.7f, 7198.69f, 885.51f, 7204.14f, 883f, 7209.61f, 880.54f, 7215.14f, 878.21f, 7220.57f, 875.66f, 7225.89f, 872.9f, 7231.69f, 871.65f } },
            // By its marks, which go with the letter cart from stop to stop.
            new Cartage { task = "fallenBattlefield:letterCart.road", shape = "handcart", beside = 1.8f, marks = new[] { "stone1", "stone3", "stone5", "stone8" } },
        };

        const float CartPace = 1.3f, CartLag = 12f, CartLet = 150f;
        static readonly bool carting = !Route.Flag("-nocarts");
        string carted = "", cartedIn = "";

        void Carts()
        {
            if (!carting || walker == null) return; string task = Errand.Here != null ? Errand.Here.Id : "";
            if (land != cartedIn) { cartedIn = land; carted = ""; foreach (var c in cartages) Unhitch(c); barrow = null; }
            var you = walker.transform.position; bool taken = task != carted; carted = task; float dt = Mathf.Min(Time.deltaTime, 0.1f);
            foreach (var c in cartages)
            {
                bool mine = land.Length > 0 && c.task == task; if (mine && taken) Unhitch(c); // taken up anew: from the start again
                if (c.go == null) { if (mine && Underground.Now == null) Hitch(c, you); continue; }
                if (Flat(c.go.position, you) > CartLet) Unhitch(c); else if (dt > 0f) Pull(c, you, dt);
            }
            BarrowSwings(you, dt, task);
        }

        /// <summary>Puts one at the start of its line. Nothing yet while its marks or the ground there are not to be had, or nobody is near.</summary>
        void Hitch(Cartage c, Vector3 you)
        {
            int n = c.marks != null ? c.marks.Length : c.points.Length / 2; var line = new Vector3[n];
            for (int i = 0; i < n; i++)
            {
                if (c.marks == null) line[i] = new Vector3(-c.points[i * 2], 0f, -c.points[i * 2 + 1]);
                else { var m = MarkOf(c.task, c.marks[i]); if (m == null) return; line[i] = new Vector3(m.at.x, 0f, m.at.z); }
            }
            if (Flat(line[0], you) > CartLet - 30f) return; var way = line[1] - line[0]; way = way.sqrMagnitude < 0.01f ? Vector3.forward : way.normalized;
            var at = line[0] + new Vector3(way.z, 0f, -way.x) * c.beside; Vector3 on; if (!Level(at, 0f, out on)) return;
            c.line = line; c.far = 0f; c.length = 0f; for (int i = 1; i < n; i++) c.length += Vector3.Distance(line[i - 1], line[i]);
            var go = new GameObject("Cart " + c.shape); go.transform.SetParent(transform, false); go.transform.SetPositionAndRotation(on, Quaternion.LookRotation(way));
            go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("cart " + c.shape, c.shape == "wagon" ? (System.Action<HandMesh>)CartWagon : c.shape == "sledge" ? (System.Action<HandMesh>)CartSledge : CartHand);
            go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; c.go = go.transform;
        }

        static void Unhitch(Cartage c) { if (c.go != null) Destroy(c.go.gameObject); c.go = null; c.beast = null; c.coming = null; }

        void Pull(Cartage c, Vector3 you, float dt)
        {
            Vector3 way; var on = OnWay(c.line, c.far, out way); way.y = 0f; way = way.sqrMagnitude < 0.01f ? c.go.forward : way.normalized;
            var to = you - c.go.position; to.y = 0f;
            bool goes = c.far < c.length && Underground.Now == null && (to.magnitude <= CartLag || Vector3.Dot(to, way) > 0f); // whoever is ahead is not waited for
            if (goes) c.far = Mathf.Min(c.length, c.far + CartPace * dt);
            var want = on + new Vector3(way.z, 0f, -way.x) * c.beside; var was = c.go.position; want.y = was.y; var now = Vector3.MoveTowards(was, want, CartPace * 2f * dt); float moved = Flat(was, now);
            Vector3 floor; if (moved > 0.001f && Level(now, 0f, out floor)) now.y = Mathf.MoveTowards(was.y, floor.y, 3f * dt);
            c.go.position = now; if (goes) c.go.rotation = Quaternion.RotateTowards(c.go.rotation, Quaternion.LookRotation(way), 70f * dt);
            if (!c.ox) return;
            if (c.beast == null)
            {
                if (c.coming == null) c.coming = Resources.LoadAsync<GameObject>("Monsters/waterBuffalo"); if (!c.coming.isDone) return;
                var made = c.coming.asset as GameObject; if (made == null || made.GetComponent<Beast>() == null) return; // the cart alone
                var ox = Instantiate(made, c.go); ox.transform.localPosition = new Vector3(0f, 0f, 2.9f); ox.transform.localRotation = Quaternion.identity; foreach (var col in ox.GetComponentsInChildren<Collider>()) col.enabled = false; c.beast = ox.GetComponent<Beast>();
            }
            c.beast.Travel(moved / dt, false);
        }

        // ------------------------------------------------------------ the barrow that floats

        // It is a built thing with a door and a rudder (Editor/LandDrift.cs), so it is not stood in for: while the anchor line is in hand, the one at
        // its first mooring swings two metres to and fro on that line. Never while they are on it or in it; it holds where it is then.
        const string BarrowTask = "ghostlightFens:barrowThatFloats.line", BarrowName = "Adrift ghostlightFens:barrowThatFloats 0";
        static readonly Vector3 BarrowPost = new Vector3(3402.91f, 0f, 6115.91f);
        GameObject barrow; Vector3 barrowLaid; float barrowLook, barrowTurn, barrowOff;

        void BarrowSwings(Vector3 you, float dt, string task)
        {
            bool mine = task == BarrowTask;
            if (barrow == null)
            {
                if (!mine || Time.time < barrowLook) return; barrowLook = Time.time + 1f; barrow = GameObject.Find(BarrowName); if (barrow == null) return;
                barrowLaid = barrow.transform.position; barrowTurn = barrowOff = 0f;
            }
            if (!mine && barrowOff == 0f) { barrow = null; return; }
            RaycastHit hit; if (Underground.Now != null || Physics.Raycast(you + Vector3.up, Vector3.down, out hit, 4f, Solid, QueryTriggerInteraction.Ignore) && hit.transform.IsChildOf(barrow.transform)) return;
            if (mine) barrowTurn += 0.07f * dt;
            barrowOff = Mathf.MoveTowards(barrowOff, mine ? 2f * Mathf.Sin(barrowTurn) : 0f, 0.15f * dt);
            var out_ = barrowLaid - BarrowPost; out_.y = 0f; barrow.transform.position = barrowLaid + Vector3.Cross(Vector3.up, out_.normalized) * barrowOff;
        }

        // ------------------------------------------------------------ their shapes: the ground at the origin, the front along +Z

        static Color CartWood { get { return HandMesh.Ink("#8a6a45"); } } static Color CartDark { get { return HandMesh.Ink("#4a3626"); } } static Color CartCloth { get { return HandMesh.Ink("#a89878"); } } static Color CartStone { get { return HandMesh.Ink("#8d8a83"); } }

        static void CartWheels(HandMesh h, float out_, float z, float r)
        {
            foreach (int x in new[] { -1, 1 }) h.Rod(new Vector3(x * out_, r, z), new Vector3(x * (out_ + 0.09f), r, z), r, r, CartDark, CartWood, 14);
            h.Rod(new Vector3(-out_, r, z), new Vector3(out_, r, z), 0.04f, 0.04f, CartDark);
        }
        internal static void CartWagon(HandMesh h)
        {
            CartWheels(h, 0.72f, -0.8f, 0.45f); CartWheels(h, 0.72f, 0.8f, 0.45f); h.Box(new Vector3(0f, 0.62f, 0f), new Vector3(1.3f, 0.09f, 2.4f), CartWood);
            foreach (int x in new[] { -1, 1 }) h.Box(new Vector3(x * 0.62f, 0.86f, 0f), new Vector3(0.06f, 0.4f, 2.4f), CartDark).Rod(new Vector3(x * 0.5f, 0.6f, 1.15f), new Vector3(x * 0.42f, 0.75f, 3.2f), 0.035f, 0.03f, CartWood);
            h.Box(new Vector3(0f, 1.05f, -0.15f), new Vector3(1.14f, 0.7f, 1.8f), CartCloth, Quaternion.identity, 0.7f, 0.85f);
        }
        static void CartSledge(HandMesh h)
        {
            foreach (int x in new[] { -1, 1 }) h.Rod(new Vector3(x * 0.42f, 0.05f, -0.9f), new Vector3(x * 0.42f, 0.05f, 0.85f), 0.05f, 0.05f, CartDark).Rod(new Vector3(x * 0.42f, 0.05f, 0.85f), new Vector3(x * 0.38f, 0.34f, 1.15f), 0.05f, 0.04f, CartDark);
            for (int i = 0; i < 5; i++) h.Box(new Vector3(0f, 0.14f, -0.7f + i * 0.34f), new Vector3(1f, 0.07f, 0.24f), CartWood);
            h.Box(new Vector3(0f, 0.3f, -0.05f), new Vector3(0.82f, 0.25f, 1.2f), CartStone, Quaternion.identity, 0.96f, 0.97f);
        }
        internal static void CartHand(HandMesh h)
        {
            CartWheels(h, 0.5f, -0.1f, 0.36f); h.Box(new Vector3(0f, 0.48f, 0f), new Vector3(0.86f, 0.07f, 1.3f), CartWood);
            foreach (int x in new[] { -1, 1 }) h.Box(new Vector3(x * 0.41f, 0.64f, 0f), new Vector3(0.05f, 0.26f, 1.3f), CartDark).Rod(new Vector3(x * 0.34f, 0.5f, 0.6f), new Vector3(x * 0.3f, 0.82f, 1.5f), 0.028f, 0.025f, CartWood);
            h.Lump(new Vector3(-0.18f, 0.7f, -0.25f), new Vector3(0.45f, 0.4f, 0.55f), CartCloth, 3).Lump(new Vector3(0.17f, 0.68f, 0.2f), new Vector3(0.42f, 0.36f, 0.5f), CartCloth, 8);
        }
    }
}
