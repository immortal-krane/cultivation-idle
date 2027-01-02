// People at the goods in Tidewatch (CO1, L2202), from seven in the morning to five: where the crates and the cart of sacks stand at the harbour town's gate, two porters carry sacks from one heap to the other, and one
// who keeps the tally looks on. A sack is taken up from the heap, carried in both arms, put down, and they go back for the next. They have the motions everybody has; the arms are led to the sack (HandArms.cs).
// Nothing is bought, sold, paid or saved. -noarmed leaves it out with the rest of Bystanders.Arms.cs.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders
    {
        internal static readonly Vector3 Goods = new Vector3(-9644f, 0f, -141f); // World/Regions/leviathanCoast.json: crates at 9640 to 9655 E, 134 to 146 N
        const float Heaps = 6.5f, Bends = 1.8f;
        /// <summary>For the check: sacks put down.</summary>
        public int Carried { get; private set; }

        void Loads(Vector3 you, float hour, ref float near, ref Scene best)
        {
            if (here != "leviathanCoast" || !May("loads") || !DayClock.Within(hour, 7f, 16.5f) || none_.Contains("loads") || Beings.Flat(Goods, you) >= near) return; near = Beings.Flat(Goods, you); best = new Scene { kind = "loads", key = "loads", want = Goods, fore = Quaternion.Euler(0f, 30f, 0f) * Vector3.forward, tries = 60, open = true };
        }
        bool LayLoads(Scene s)
        {
            if (s.kind != "loads") return false; s.from = 7f; s.until = 17f; s.parts = new[] { P("porter", -0.5f, -2.3f, 180f, Does.Stands), P("townsman", 0.7f, -2.3f, 180f, Does.Stands), P("merchant", -2.2f, 0.6f, 90f, Does.Stands) };
            s.props = new[] { O("heap of sacks", Heap, 0.1f, -3.4f, 10f), O("heap of sacks", Heap, 0.1f, Heaps - 1.2f, 190f) }; return true;
        }
        /// <summary>Each porter's own way from one heap to the other: two by two in the line, clear from end to end.</summary>
        bool FitsLoads(Scene s, Vector3 mid, float yaw)
        {
            s.line = new Vector3[4]; var q = Quaternion.Euler(0f, yaw, 0f); for (int i = 0; i < 2; i++) { s.line[i * 2] = s.parts[i].spot; if (!Fits(s, mid + q * new Vector3(s.parts[i].at.x, 0f, Heaps - 2.3f), mid.y, 0.34f, out s.line[i * 2 + 1]) || !Clear(s.line[i * 2], s.line[i * 2 + 1])) return false; } return true;
        }

        void Lugs(Part p, int i, Vector3 you)
        {
            var t = p.body.t; if (i == 2) { bool by = Beings.Flat(you, t.position) < 2.3f; Turn(p, by ? Beings.Yaw(you - t.position) : Beings.Yaw(scene.middle - t.position)); p.body.Do(by || Mathf.FloorToInt(Time.time / 6f) % 3 != 0 ? "Wait" : "Talk", 0.5f); return; }
            if (p.staff == null) { p.arms = new HandArms(); p.staff = new GameObject("Sack"); p.staff.transform.SetParent(t, true); p.staff.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("carried sack", Sack); p.staff.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; p.staff.SetActive(false); p.stage = i == 0 ? 0 : 2; p.since = Time.time; } // one comes as the other goes
            float stood = Time.time - p.since; bool there = p.stage < 2; // 0: takes one up. 1: carries it. 2: puts it down. 3: goes back
            if (p.stage % 2 == 0) { Turn(p, scene.yaw + (there ? 180f : 0f)); p.body.Do(stood < Bends ? "Crouch" : "Stand", 0.35f); if (p.stage == 2 && p.stroke == 0 && stood > Bends * 0.6f) { p.stroke = 1; Carried++; } if (stood > Bends + 0.5f) { p.stage++; p.stroke = 0; } }
            else if (Goes(p, scene.line[i * 2 + (there ? 1 : 0)], there ? 0.95f : 1.25f, you)) { p.stage = there ? 2 : 0; p.since = Time.time; }
        }
        /// <summary>The sack before the chest, both arms round it: from when they rise with it to when they bend to put it down.</summary>
        void Carries(Part p, Transform sack)
        {
            float stood = Time.time - p.since; bool has = p.stage == 1 || p.stage == 0 && stood > Bends || p.stage == 2 && stood < Bends * 0.6f; if (sack.gameObject.activeSelf != has) sack.gameObject.SetActive(has); HandArms.Arm r = p.arms.right, l = p.arms.left; if (!has) return;
            var t = p.body.t; var mid = (r.Shoulder + l.Shoulder) * 0.5f - Vector3.up * 0.34f + t.forward * 0.3f; sack.SetPositionAndRotation(mid, t.rotation); r.goal = mid + t.right * 0.2f - Vector3.up * 0.08f + t.forward * 0.06f; l.goal = mid - t.right * 0.2f - Vector3.up * 0.08f + t.forward * 0.06f; l.weight = 1f; p.arms.Place();
        }

        static readonly Action<HandMesh> Sack = h => { h.Lump(Vector3.zero, new Vector3(0.5f, 0.36f, 0.32f), I("#a98f63"), 4); h.Lump(new Vector3(0.27f, 0.03f, 0f), new Vector3(0.12f, 0.16f, 0.14f), I("#8d744c"), 6); };
        static readonly Action<HandMesh> Heap = h => { for (int i = 0; i < 6; i++) { float x = i < 3 ? (i - 1) * 0.52f : i < 5 ? (i - 3.5f) * 0.52f : 0f, y = i < 3 ? 0.15f : i < 5 ? 0.43f : 0.69f; h.Lump(new Vector3(x, y, 0.04f * (i * 5 % 3 - 1)), new Vector3(0.54f, 0.34f, 0.42f), I(i % 2 == 0 ? "#a98f63" : "#9a8157"), 20 + i); } };
    }
}
