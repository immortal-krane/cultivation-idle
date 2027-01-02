// Small lights and light things of the new places ("motes" in the layout): moths that settle on whoever sits still, flames that lean, the light
// that runs along the ridge in the Glowing Rain, down on the wind, blue fire on the pines. Where each one is, Core/Motes.cs says; here all of
// one row are one mesh, written anew each frame while somebody is near, and nothing at all when nobody is. They have no walls, ask for
// nothing and give nothing.
//
// Compiled, and its sums tested, outside Unity; not seen there yet (docs/world-plan/improve/CLIENT.md).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One row. `ups`: how high over the ground, one or more; `line`: what it runs along, or its points; `rain`: only while it rains; `on`: how far it has come up, 0 to 1.</summary>
        internal sealed class Moting
        {
            public Motes.How how; public When when; public int n; public float wide, pace, apart, tall, calm, next, on; public double gone; public float fall; public bool rain, house, set, soft; public float[] ups, along; public Vector3 at, was; public Vector3[] line, seats, points, faces; public Color[] colours; public Color low, tip;
            public GameObject go; public Mesh mesh; public Light glow; public Doorway door;
        }

        const float MoteSeen = 75f; const int MoteCorners = 6;
        static readonly int[] MoteSides = { 0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4 };

        static void Moted(Place p, JsonValue v)
        {
            if (!v.Has("motes")) return; foreach (var j in v["motes"].Items)
            {
                Motes.How how; if (!Motes.Known(Hunts.S(j, "how"), out how)) { Debug.LogWarning("[School] " + p.name + ": no such motes: " + Hunts.S(j, "how")); continue; }
                bool settles = how == Motes.How.Settle, blows = how == Motes.How.Blow, runs = how == Motes.How.Run, tips = how == Motes.How.Tips;
                var m = new Moting { how = how, when = WhenOf(j), n = Mathf.Clamp((int)F(j, "n", settles ? 24f : blows ? 30f : runs ? 90f : 12f), 1, 400), wide = Mathf.Max(0.5f, F(j, "wide", settles ? 5f : blows ? 8f : runs ? 1.2f : 3.4f)), pace = F(j, "pace", 1.4f), apart = Mathf.Max(10f, F(j, "apart", 60f)), rain = Hunts.B(j, "rain"), house = Hunts.B(j, "house") };
                m.tall = F(j, "tall", settles ? 0.07f : blows ? 0.05f : runs ? 0.12f : tips ? 0.35f : 0.1f);
                m.ups = j.Has("up") ? j["up"].IsArray ? j["up"].Items.ConvertAll(q => (float)q.Number).ToArray() : new[] { (float)j["up"].Number } : new[] { settles ? 1.2f : blows ? 1.6f : 0f }; if (m.ups.Length == 0) m.ups = new[] { 0f };
                if (j.Has("line")) m.line = j["line"].Items.ConvertAll(EN).ToArray(); if (j.Has("at")) m.at = EN(j["at"]); else if (m.line != null && m.line.Length > 0) m.at = m.line[0]; else { Debug.LogWarning("[School] " + p.name + ": motes that are nowhere"); continue; }
                if (runs && (m.line == null || m.line.Length < 2)) continue; if (tips && m.line == null) m.line = new[] { m.at };
                string low = Hunts.S(j, "low"), tip = Hunts.S(j, "tip"); m.low = HandMesh.Ink(low.Length > 0 ? low : settles ? "#e9e2cf" : blows ? "#efebe2" : runs ? "#7fd8b0" : tips ? "#6fa8ff" : "#f0a040"); m.tip = HandMesh.Ink(tip.Length > 0 ? tip : settles ? "#fffaf0" : blows ? "#ffffff" : runs ? "#d8fff0" : tips ? "#d6e8ff" : "#ffe6a0");
                m.fall = !blows || oldMotes ? 0f : F(j, "fall", low.Length > 0 ? 0.55f : 0f); // snow and ash have a colour of their own there, and sink; down has none, and flies
                p.motes.Add(m);
            }
        }

        /// <summary>As it was: black specks that blow level.</summary>
        static readonly bool oldMotes = Route.Flag("-oldmotes"); static Material flakes; const float FlakeWide = 0.9f; // of `tall`, from its middle: 9 cm across

        /// <summary>What is on the wind is drawn as soft flakes (Resources/Flakes.shader), four corners each. False where that shader does not run: then it is as it was.</summary>
        static bool Flaked(Moting m)
        {
            if (oldMotes) return false; if (flakes == null) { var s = Resources.Load<Shader>("Flakes"); if (s == null || !s.isSupported) return false; flakes = new Material(s) { name = "Flakes" }; }
            int all = m.seats.Length; m.points = new Vector3[all * 4]; m.faces = new Vector3[all * 4]; m.colours = new Color[all * 4]; var uv = new Vector2[all * 4]; var tri = new int[all * 6];
            var c = Color.Lerp(m.low, m.tip, 0.5f); c.a = Mathf.Lerp(0.6f, 0.3f, c.grayscale); // how light it is at the least: grey needs more of it, to be seen by night
            for (int i = 0; i < all; i++)
            {
                int k = i * 4, t = i * 6; for (int q = 0; q < 4; q++) { uv[k + q] = new Vector2(q & 1, q >> 1); m.colours[k + q] = c; } tri[t] = k; tri[t + 1] = k + 2; tri[t + 2] = k + 1; tri[t + 3] = k + 1; tri[t + 4] = k + 2; tri[t + 5] = k + 3;
            }
            m.mesh = new Mesh { name = "flakes" }; m.mesh.MarkDynamic(); m.mesh.vertices = m.points; m.mesh.uv = uv; m.mesh.triangles = tri; m.go = new GameObject("Motes"); m.go.transform.position = m.at; m.go.AddComponent<MeshFilter>().sharedMesh = m.mesh;
            var skin = m.go.AddComponent<MeshRenderer>(); skin.sharedMaterial = flakes; skin.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; skin.receiveShadows = false; return m.soft = true;
        }
        static void Flake(Moting m, int i, Mote o) { int k = i * 4; var at = new Vector3(o.x, o.y, o.z); var size = new Vector3(m.tall * FlakeWide * (0.7f + 0.6f * Motes.Own(i, 5)) * o.size * m.on, 0f, 0f); for (int q = 0; q < 4; q++) { m.points[k + q] = at; m.faces[k + q] = size; } }

        /// <summary>What stands on a tip and is under 10 cm high is a drop that glints, and no fire: it lights nothing round it.</summary>
        static bool Dew(Moting m) { return m.how == Motes.How.Tips && m.tall < 0.1f; }

        static void Clear(Moting m) { if (m.go != null) Destroy(m.go); if (m.mesh != null) Destroy(m.mesh); m.go = null; m.mesh = null; m.glow = null; m.on = m.calm = 0f; m.set = m.soft = false; m.door = null; }

        void Flit(Place p, Vector3 you, float h, bool far)
        {
            float dt = Mathf.Min(Time.deltaTime, 0.1f); for (int i = 0; i < p.motes.Count; i++)
            {
                var m = p.motes[i]; if (far) { if (m.set) Clear(m); continue; } bool there = Underground.Now == null && Near(m, you) && m.when.Now(p, h) && (!m.rain || Weather.Here != null && Weather.Here.Now.falls == Weather.Falls.Rain && Weather.Here.Falling > 0.05f);
                if (there && m.house) { if (m.door == null && Time.time >= m.next) { m.next = Time.time + 1f; m.door = DoorOf(m.at); } there = m.door != null && m.door.Occupied; } // nobody sees them through the walls
                if (there && !m.set) { if (Time.time < m.next && !m.house) continue; m.next = Time.time + 0.5f; if (!Sat(m)) continue; m.set = true; }
                m.on = Mathf.MoveTowards(m.on, there ? 1f : 0f, dt * 0.7f); if (m.on <= 0f) { if (m.set) Clear(m); continue; }
                Drawn(m, you, dt);
            }
        }

        static bool Near(Moting m, Vector3 you)
        {
            if (Flat(m.at, you) < MoteSeen + m.wide) return true; if (m.line == null) return false;
            for (int i = 1; i < m.line.Length; i++) { Vector3 a = m.line[i - 1], ab = m.line[i] - a, ay = you - a; ab.y = ay.y = 0f; if (Flat(a + ab * Mathf.Clamp01(Vector3.Dot(ay, ab) / Mathf.Max(0.01f, ab.sqrMagnitude)), you) < MoteSeen) return true; }
            return false;
        }
        static Doorway DoorOf(Vector3 at) { Doorway best = null; float least = HouseWide * HouseWide; foreach (var d in Doorway.All) { if (d == null) continue; var q = d.transform.position - at; q.y = 0f; if (q.sqrMagnitude < least) { least = q.sqrMagnitude; best = d; } } return best; }

        /// <summary>Where each of them has its seat, once, as soon as the ground is in. What has no ground there is left out.</summary>
        bool Sat(Moting m)
        {
            Vector3 on; if (m.house) m.at = m.door.transform.position; else { if (!Level(m.at, 0f, out on)) return false; m.at.y = on.y; }
            if (m.how == Motes.How.Lean)
            {
                int each = Mathf.Max(1, m.n / m.ups.Length); m.seats = new Vector3[each * m.ups.Length]; var turn = m.house ? m.door.transform.rotation : Quaternion.identity;
                for (int f = 0; f < m.ups.Length; f++) for (int i = 0; i < each; i++) { float x, z; Motes.Seat(i, each, m.wide, out x, out z); m.seats[f * each + i] = m.at + turn * new Vector3(x, m.ups[f] + 0.12f * (i % 3 - 1), z); }
            }
            else if (m.how == Motes.How.Tips) { m.seats = new Vector3[m.line.Length]; for (int i = 0; i < m.line.Length; i++) { var q = m.line[i]; if (!Level(q, 0f, out on)) return false; m.seats[i] = new Vector3(q.x, on.y + m.ups[i % m.ups.Length], q.z); } }
            else if (m.how == Motes.How.Run)
            {
                float length = 0f; for (int i = 1; i < m.line.Length; i++) length += Vector3.Distance(m.line[i - 1], m.line[i]); m.seats = new Vector3[m.n]; m.along = new float[m.n]; Vector3 ahead;
                for (int i = 0; i < m.n; i++) { m.along[i] = (i + 0.5f) / m.n * length; var q = OnWay(m.line, m.along[i], out ahead); q += new Vector3(ahead.z, 0f, -ahead.x).normalized * ((Motes.Own(i, 6) * 2f - 1f) * m.wide); m.seats[i] = Level(q, 0f, out on) ? on : new Vector3(0f, float.NaN, 0f); }
            }
            else m.seats = new Vector3[m.n]; if (m.how == Motes.How.Blow && Flaked(m)) { m.was = walker.transform.position; return true; }
            int all = m.seats.Length; m.points = new Vector3[all * MoteCorners]; m.faces = new Vector3[m.points.Length]; m.colours = new Color[m.points.Length]; var tri = new int[all * MoteSides.Length]; for (int i = 0; i < all; i++) for (int k = 0; k < MoteSides.Length; k++) tri[i * MoteSides.Length + k] = i * MoteCorners + MoteSides[k];
            m.mesh = new Mesh { name = "motes" }; m.mesh.MarkDynamic(); m.mesh.vertices = m.points; m.mesh.triangles = tri; m.go = new GameObject("Motes"); m.go.transform.position = m.at; m.go.AddComponent<MeshFilter>().sharedMesh = m.mesh; var skin = m.go.AddComponent<MeshRenderer>(); skin.sharedMaterial = HandMesh.Paint; skin.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, m.how == Motes.How.Blow ? Color.black : m.how == Motes.How.Settle ? new Color(0.5f, 0.48f, 0.4f) : m.how == Motes.How.Lean ? new Color(1f, 0.62f, 0.28f) * 3f : m.how == Motes.How.Tips ? Dew(m) ? new Color(0.75f, 0.9f, 1f) * 1.5f : new Color(0.35f, 0.6f, 1f) * 5f : new Color(0.3f, 0.95f, 0.65f) * 3f); skin.SetPropertyBlock(b);
            if (m.how == Motes.How.Run || m.how == Motes.How.Tips && !Dew(m)) { m.glow = new GameObject("glow").AddComponent<Light>(); m.glow.transform.SetParent(m.go.transform, false); m.glow.type = LightType.Point; m.glow.shadows = LightShadows.None; m.glow.range = 8f; m.glow.intensity = 0f; m.glow.color = m.how == Motes.How.Run ? new Color(0.55f, 1f, 0.8f) : new Color(0.55f, 0.75f, 1f); }
            m.was = walker.transform.position; return true;
        }

        void Drawn(Moting m, Vector3 you, float dt)
        {
            double t = Time.timeAsDouble; float pace = dt > 0f ? Flat(you, m.was) / dt : 0f; m.was = you; int all = m.seats.Length; float most = 0f; var to = you - m.at; var shine = Vector3.zero;
            if (m.how == Motes.How.Settle) m.calm = Motes.Calm(m.calm, pace, Flat(m.at, you) < m.wide + 1.5f && !walker.Flying, all, dt); m.gone += dt * (m.fall > 0f ? 0.25f : 1f) * (0.5f + 5f * (Weather.Here != null ? Weather.Here.Wind : 0.1f)); float toward = 53f * Mathf.Deg2Rad; // Breeze.cs has the same way
            for (int i = 0; i < all; i++)
            {
                Mote o; bool none = float.IsNaN(m.seats[i].y); var s = none ? Vector3.zero : m.seats[i] - m.at; switch (m.how)
                {
                    case Motes.How.Settle: o = Motes.Settle(i, t, m.wide, m.ups[0], Motes.Down(i, m.calm), to.x, to.y, to.z, 1.7f); break;
                    case Motes.How.Blow: o = m.fall > 0f ? Motes.Fall(i, t, m.gone, m.wide, m.ups[0], m.fall, Mathf.Sin(toward), Mathf.Cos(toward)) : Motes.Blow(i, t, m.gone, m.wide, m.ups[0], Mathf.Sin(toward), Mathf.Cos(toward)); break;
                    case Motes.How.Tips: o = Motes.Tip(i, t, s.x, s.y, s.z, m.tall); break;
                    case Motes.How.Lean: o = Motes.Lean(i, t, s.x, s.y, s.z, m.tall, Mathf.Abs(s.y - to.y - 1.4f) < 2.4f, to.x, to.z); break; // to whoever is on their own floor
                    default: o = none ? default(Mote) : new Mote { x = s.x, y = s.y, z = s.z, tx = s.x, ty = s.y + m.tall * (0.6f + 0.6f * Motes.Own(i, 7)), tz = s.z, size = 1f, light = Motes.Lit(t, m.along[i], m.pace, m.apart, m.apart * 0.25f) }; break; // a cap stands there dark as well
                }
                if (m.soft) { Flake(m, i, o); continue; } Shape(m, i, o, m.how == Motes.How.Run ? 0.5f : m.how == Motes.How.Settle ? 0.6f : 0.28f); if (m.glow == null || o.light <= 0f) continue;
                var here = new Vector3(o.x, o.ty + 0.25f, o.z); float near = o.light / (1f + 0.05f * (here - to).sqrMagnitude); if (near > most) { most = near; shine = here; }
            }
            if (m.glow != null) { m.glow.intensity = Mathf.MoveTowards(m.glow.intensity, most > 0f ? 2.5f * m.on : 0f, 6f * dt); if (most > 0f) m.glow.transform.localPosition = m.glow.intensity < 0.2f ? shine : Vector3.MoveTowards(m.glow.transform.localPosition, shine, 12f * dt); }
            m.mesh.vertices = m.points; m.mesh.normals = m.faces; m.mesh.colors = m.colours; m.mesh.RecalculateBounds();
        }

        /// <summary>One of them: a point below, four corners round its middle and a point above. What runs is widest near the top, like a cap.</summary>
        static void Shape(Moting m, int i, Mote o, float wide)
        {
            int k = i * MoteCorners; Vector3 foot = new Vector3(o.x, o.y, o.z), up = new Vector3(o.tx, o.ty, o.tz) - foot; float size = o.size * m.on, tall = up.magnitude; if (size <= 0f || tall < 0.0001f) { for (int c = 0; c < MoteCorners; c++) m.points[k + c] = foot; return; }
            up /= tall; var side = Vector3.Cross(up, Mathf.Abs(up.y) > 0.9f ? Vector3.right : Vector3.up).normalized; var over = Vector3.Cross(up, side); bool light = m.how == Motes.How.Settle || m.how == Motes.How.Blow;
            float r = Mathf.Max(0.008f, (light ? m.tall : tall) * wide) * size; var mid = foot + up * (tall * (m.how == Motes.How.Run ? 0.62f : 0.36f) * size); m.points[k] = foot; m.points[k + 1] = mid + side * r; m.points[k + 2] = mid + over * r; m.points[k + 3] = mid - side * r; m.points[k + 4] = mid - over * r; m.points[k + 5] = foot + up * (tall * size);
            m.faces[k] = -up; m.faces[k + 1] = side; m.faces[k + 2] = over; m.faces[k + 3] = -side; m.faces[k + 4] = -over; m.faces[k + 5] = up;
            Color low = m.low, top = m.tip, half = Color.Lerp(low, top, 0.5f); low.a = half.a = o.light * 0.7f; top.a = o.light; m.colours[k] = low; for (int c = 1; c < 5; c++) m.colours[k + c] = half; m.colours[k + 5] = top;
        }
    }
}
