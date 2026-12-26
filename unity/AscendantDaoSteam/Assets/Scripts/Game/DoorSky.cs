// The sky outside the hall at home. A cavern's way out ends in one flat sheet of daylight, bright enough to light a passage by; from a
// lived-in room, through an open door, that is a white wall. So before it hangs a sky of its own: paler low down, bluer above, warm for
// a while in the evening and dark at night, by the same hour the window's garden goes by. Of the hall only (Abode.cs); -plaindoor leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class DoorSky : MonoBehaviour
    {
        const int Steps = 32; const float Wide = 1.7f, High = 3.1f, Out = 9.12f; // just before the sheet at the porch's end (abode.py, porch: END + 0.03)
        static readonly Color LowDay = new Color(0.80f, 0.87f, 0.91f), HighDay = new Color(0.44f, 0.61f, 0.80f), LowNight = new Color(0.12f, 0.15f, 0.27f), HighNight = new Color(0.035f, 0.05f, 0.12f), Dusk = new Color(0.95f, 0.62f, 0.42f);
        Mesh mesh; Material paint; MeshRenderer own; RoomPlan plan; Texture2D shades; readonly Color[] row = new Color[Steps]; float shown = -1f;

        void Start()
        {
            Material sheet = null; if (!Route.Flag("-plaindoor")) foreach (var r in GetComponentsInChildren<Renderer>(true)) foreach (var m in r.sharedMaterials) if (m != null && m.name.StartsWith("own_caveSky", System.StringComparison.Ordinal)) sheet = m;
            if (sheet == null) { enabled = false; return; }
            mesh = new Mesh { name = "door-sky" };
            mesh.vertices = new[] { new Vector3(-Wide, 0f, Out), new Vector3(Wide, 0f, Out), new Vector3(Wide, High, Out), new Vector3(-Wide, High, Out) };
            mesh.uv = new[] { new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(1f, 1f), new Vector2(0f, 1f) };
            mesh.triangles = new[] { 0, 2, 1, 0, 3, 2 }; mesh.RecalculateNormals(); // seen from the room, which lies towards -z
            shades = new Texture2D(1, Steps, TextureFormat.RGBA32, false) { name = "door-sky", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear };
            paint = new Material(sheet) { name = "door sky", mainTexture = shades }; paint.SetColor("_BaseColor", Color.white);
            var go = new GameObject("Door sky", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(transform, false); go.GetComponent<MeshFilter>().sharedMesh = mesh;
            own = go.GetComponent<MeshRenderer>(); own.sharedMaterial = paint; own.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; own.receiveShadows = false; plan = GetComponent<RoomPlan>(); Update();
        }

        /// <summary>The hall is shown and put away by its plan, which counted its parts before this one came.</summary>
        void Update() { bool on = plan == null || plan.Shown; if (own.enabled != on) own.enabled = on; if (on) Paint(); }

        void Paint()
        {
            float evening = DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f; if (Mathf.Abs(evening - shown) < 0.004f) return; shown = evening;
            float warm = 4f * evening * (1f - evening);
            for (int i = 0; i < Steps; i++)
            {
                float up = Mathf.SmoothStep(0f, 1f, i / (Steps - 1f)); var c = Color.Lerp(Color.Lerp(LowDay, HighDay, up), Color.Lerp(LowNight, HighNight, up), evening);
                c = Color.Lerp(c, Dusk, warm * 0.55f * (1f - up)); c.a = 1f; row[i] = c;
            }
            shades.SetPixels(row); shades.Apply(false);
        }

        void OnDestroy() { if (mesh != null) Destroy(mesh); if (paint != null) Destroy(paint); if (shades != null) Destroy(shades); }
    }
}
