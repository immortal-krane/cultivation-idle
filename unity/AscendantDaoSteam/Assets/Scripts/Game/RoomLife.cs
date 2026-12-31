// What makes one land's rooms look unlike the next's, and lived in: the plaster in the land's own colour, bowls on the table at meal times, and a
// quilt thrown back in the morning. All of it is put in when the room comes (Doorway.cs) and goes with it; nothing here stops anybody.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RoomLife : MonoBehaviour
    {
        /// <summary>What each land's plaster is multiplied by. The Foothills and every land not named keep the pale one.</summary>
        static readonly Dictionary<string, string> walls = new Dictionary<string, string>
        {
            { "redDust", "#e6bfa4" }, { "emberWastes", "#c9b3a6" }, { "mirageSands", "#f0d5a6" }, { "frostpeak", "#d3dde4" }, { "leviathanCoast", "#cfd9d2" }, { "venomJungle", "#c6cfae" }, { "soulValley", "#c5cbc3" }
        };

        /// <summary>The clay walls of poor houses and farms: the same shift of colour, but no darker, for they are dark enough.</summary>
        const string Clay = "plaster_b39268";

        /// <summary>When a household eats, and until when nobody has made the beds.</summary>
        static bool Meal(float h) { return DayClock.Within(h, 6.6f, 7.8f) || DayClock.Within(h, 11.6f, 12.9f) || DayClock.Within(h, 17.6f, 19f); }
        static bool Unmade(float h) { return DayClock.Within(h, 6f, 8f); }

        RoomPlan plan; Doorway door; readonly List<GameObject> meals = new List<GameObject>(), quilts = new List<GameObject>(); readonly List<List<int>> beds = new List<List<int>>(); float next; // beds: whose places each quilt covers

        static readonly float Relief = Route.Flag("-chiprims") ? 0.3f : 0f; // -chiprims: as it was

        public static void Dress(RoomPlan plan, string land, bool home, Doorway door)
        {
            string hex; Color tint = Color.white; if (walls.TryGetValue(land, out hex)) ColorUtility.TryParseHtmlString(hex, out tint);
            var clay = tint / Mathf.Max(0.01f, tint.maxColorComponent); clay.a = 1f; var block = new MaterialPropertyBlock();
            foreach (var r in plan.GetComponentsInChildren<Renderer>(true))
            {
                var own = r.sharedMaterials;
                for (int i = 0; i < own.Length; i++)
                {
                    if (own[i] == null || !own[i].name.StartsWith("plaster")) continue; r.GetPropertyBlock(block, i);
                    block.SetFloat("_BumpScale", Relief); // in here only, and none at all: the rims of its chips stand so steep that where a lamp shines along the wall they caught nothing but the blue of the night. Chips and cracks are painted in the colour as well
                    if (own[i].name == "plaster" || own[i].name == Clay) block.SetColor("_BaseColor", own[i].GetColor("_BaseColor") * (own[i].name == Clay ? clay : tint)); // any other shade is one land's own already
                    r.SetPropertyBlock(block, i);
                }
            }
            if (!home) return;
            var life = plan.gameObject.AddComponent<RoomLife>(); life.plan = plan; life.door = door; life.Lay();
        }

        void Lay()
        {
            for (int k = 0; k < plan.places.Length; k++)
            {
                var p = plan.places[k];
                if (p.act == "sit")
                {
                    // The table is what is before them, as high as a table: a stool by a wall has none.
                    Vector3 way = p.facing; way.y = 0f; if (way.sqrMagnitude < 0.01f) continue; way.Normalize();
                    int dish = meals.Count % 3;
                    foreach (var far in new[] { 0.42f, 0.55f })
                    {
                        var over = plan.transform.TransformPoint(p.at + way * far + Vector3.up * 1.5f); RaycastHit h;
                        if (!Physics.Raycast(over, Vector3.down, out h, 1.4f, ~0, QueryTriggerInteraction.Ignore) || h.collider.gameObject != plan.solid) continue;
                        var at = plan.transform.InverseTransformPoint(h.point); float up = at.y - p.at.y; if (up < 0.4f || up > 1f) continue;
                        meals.Add(Thing("Meal", at + Vector3.up * 0.005f, way, HandMesh.Get("room meal " + dish, m => Bowls(m, dish)))); break;
                    }
                }
                else if (p.act == "sleep")
                {
                    var at = p.at + Lie(p) * 1.05f; int same = quilts.FindIndex(q => (q.transform.localPosition - at).sqrMagnitude < 0.8f); if (same >= 0) { beds[same].Add(k); continue; } // a bed for two has one
                    int kind = quilts.Count % 3; quilts.Add(Thing("Quilt", at, Lie(p), HandMesh.Get("room quilt " + kind, m => Thrown(m, kind)))); beds.Add(new List<int> { k });
                }
            }
            Look();
        }

        /// <summary>From the pillow to the foot of the bed.</summary>
        static Vector3 Lie(RoomPlan.Place p) { var f = p.facing; f.y = 0f; return f.sqrMagnitude > 0.01f ? f.normalized : Vector3.forward; }

        GameObject Thing(string name, Vector3 at, Vector3 way, Mesh mesh)
        {
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(plan.transform, false); go.transform.localPosition = at; go.transform.localRotation = Quaternion.LookRotation(way);
            go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; go.SetActive(false); return go;
        }

        /// <summary>One place laid: a bowl of rice, a dish beside it, and sticks.</summary>
        static void Bowls(HandMesh h, int kind)
        {
            Color clay = HandMesh.Ink(new[] { "#d8d2c0", "#8fa3a8", "#a9825c" }[kind]), rice = HandMesh.Ink("#efe8d6"), dish = HandMesh.Ink("#b9b09a"), food = HandMesh.Ink(new[] { "#7d8c4a", "#a05a36", "#c39a4c" }[kind]), stick = HandMesh.Ink("#5a3a28");
            h.Turned(Vector3.zero, clay, 10, new Vector2(0.03f, 0f), new Vector2(0.065f, 0.05f), new Vector2(0.06f, 0.05f)); h.Mound(new Vector3(0f, 0.04f, 0f), 0.057f, 0.03f, rice, 9, 3);
            var by = new Vector3(0.15f, 0f, 0.07f); h.Turned(by, dish, 10, new Vector2(0.04f, 0f), new Vector2(0.085f, 0.022f), new Vector2(0.075f, 0.02f)); h.Mound(by + Vector3.up * 0.012f, 0.06f, 0.028f, food, 8, 3);
            h.Rod(new Vector3(-0.1f, 0.006f, -0.09f), new Vector3(-0.085f, 0.006f, 0.12f), 0.004f, 0.003f, stick); h.Rod(new Vector3(-0.115f, 0.006f, -0.09f), new Vector3(-0.108f, 0.006f, 0.12f), 0.004f, 0.003f, stick);
        }

        /// <summary>The quilt pushed down to the foot of the bed in folds.</summary>
        static void Thrown(HandMesh h, int kind)
        {
            Color cloth = HandMesh.Ink(new[] { "#5f6e7a", "#8f6a4a", "#5d6b55" }[kind]), lining = HandMesh.Ink("#c2b28a"); float side = kind == 1 ? -1f : 1f;
            for (int k = 0; k < 4; k++) h.Lump(new Vector3(side * (0.05f * k - 0.08f), 0.12f, 0.02f + 0.16f * k), new Vector3(0.78f - 0.07f * k, 0.17f, 0.24f), k == 1 ? lining : cloth, 31 + 7 * kind + k);
        }

        void Look() { float h = DayClock.Now != null ? DayClock.Now.hour : 12f; bool eat = Meal(h) && plan.Shown, late = Unmade(h) && plan.Shown; foreach (var g in meals) g.SetActive(eat); for (int i = 0; i < quilts.Count; i++) quilts[i].SetActive(late && !beds[i].Exists(door.Abed)); } // never over somebody who still sleeps

        void Update() { if (Time.time < next) return; next = Time.time + 0.5f; Look(); }
    }
}
