// The player's own spirit fields, where the land is kept for a home of theirs (land_azureFoothills_0, the plot by the river): one raised bed
// to a field, to the right of where a house would stand. What grows in each and how far on it is comes from the engine
// (src/steam/placeFarm.ts); what is done at one is Acts.cs and HandFields.cs. The beds are made here, so no region has to be built again.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Fields : MonoBehaviour
    {
        const string Where = "azureFoothills", Plot = "land_azureFoothills_0";
        /// <summary>How far from the middle of the plot, from bed to bed along a row, from row to row, and how far off they are still there.</summary>
        const float Aside = 9f, Along = 1.9f, Behind = 2.2f, Seen = 130f;

        sealed class Bed { public Sites.Site site; public GameObject all; public Transform crop; public MeshFilter mesh; public string look = ""; public float part = -1f; }
        readonly List<Bed> beds = new List<Bed>();
        static readonly List<Sites.Site> none = new List<Sites.Site>();
        readonly List<Sites.Site> sites = new List<Sites.Site>();
        static Fields here; float next;
        static readonly int ClearId = Shader.PropertyToID("_GrassClear");

        /// <summary>The beds that are there now, each a place to work at.</summary>
        public static List<Sites.Site> Sites { get { return here != null ? here.sites : none; } }

        void Awake() { here = this; }
        void OnDestroy() { Clear(); if (here == this) here = null; }
        void Clear() { foreach (var b in beds) if (b.all != null) Destroy(b.all); beds.Clear(); sites.Clear(); Shader.SetGlobalVector(ClearId, Vector4.zero); }

        /// <summary>The wild grass is kept off the beds and off where one kneels at them (Shaders/Grass.shader).</summary>
        void Weed()
        {
            var all = new Bounds(sites[0].at, Vector3.zero); foreach (var s in sites) { all.Encapsulate(s.at); all.Encapsulate(s.stand); }
            var half = all.extents; half.y = 0f; Shader.SetGlobalVector(ClearId, new Vector4(all.center.x, all.center.z, half.magnitude + 0.9f, 0f));
        }

        /// <summary>Called by Acts each frame: what the engine says of the fields, who stands where, and what they are at.</summary>
        public void Tell(AscendantDao.Crossplay.JsonValue fields, Vector3 from, Sites.Site at, HandWork hands)
        {
            bool mine = at != null && at.look == "farming";
            if (Time.unscaledTime < next && !mine) return; next = Time.unscaledTime + 0.4f;
            var land = Land.Of(Where); var plot = land != null && land.sites != null ? land.sites.Find(Plot) : null;
            float dx = plot != null ? plot.at.x - from.x : 0f, dz = plot != null ? plot.at.z - from.z : 0f;
            if (plot == null || dx * dx + dz * dz > Seen * Seen) { if (beds.Count > 0 && !mine) Clear(); return; }
            int own = fields != null && fields.IsArray ? fields.Items.Count : 0;
            while (beds.Count < Mathf.Max(2, own)) if (!Lay(plot, beds.Count)) return; // the ground is not in yet
            for (int i = 0; i < beds.Count; i++)
            {
                var b = beds[i]; string look = ""; float part = 0f;
                if (i < own) { var f = fields.Items[i]; look = f["look"].AsString() ?? ""; part = (float)f["part"].Number; }
                if (mine && b.site.id == at.id)
                {
                    if (!hands.On) continue; // stepping up to it: it stays as it was
                    if (hands.LetGo == 0) look = ""; // the hands' own plants stand there meanwhile
                }
                Show(b, look, part);
            }
        }

        static void Show(Bed b, string look, float part)
        {
            if (look != b.look) { b.look = look; b.part = -1f; b.crop.gameObject.SetActive(look.Length > 0); if (look.Length > 0) b.mesh.sharedMesh = PatchScene.Row(look); }
            if (look.Length == 0 || Mathf.Abs(part - b.part) < 0.004f && part < 1f || part == b.part) return;
            b.part = part; float k = Mathf.Lerp(0.16f, 1f, part); b.crop.localScale = new Vector3(0.7f + 0.3f * k, k, 0.7f + 0.3f * k);
        }

        bool Lay(Sites.Site plot, int i)
        {
            var turn = Quaternion.Euler(0, plot.yaw, 0); Vector3 ahead = turn * Vector3.forward, right = turn * Vector3.right, floor;
            var p = plot.at + right * (Aside + (i % 3 - 1) * Along) + ahead * ((i / 3) * Behind - 1f);
            if (!HandWork.Floor(p, out floor, 3f, 5f)) return false;
            var go = new GameObject("Field " + i); go.transform.SetPositionAndRotation(floor, turn);
            go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("field bed", FieldBed.Soil); go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
            var crop = new GameObject("Crop"); crop.transform.SetParent(go.transform, false); crop.transform.localPosition = Vector3.up * FieldBed.High; var mesh = crop.AddComponent<MeshFilter>(); crop.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; crop.SetActive(false);
            Vector3 stand = floor - ahead * FieldBed.Reach; Vector3 f; if (HandWork.Floor(stand, out f)) stand = f;
            var site = new Sites.Site { id = "field_" + Where + "_" + i, kind = "bench", look = "farming", name = "your field", at = floor, stand = stand, yaw = plot.yaw, room = 1f, way = new Vector3[0] };
            beds.Add(new Bed { site = site, all = go, crop = crop.transform, mesh = mesh }); sites.Add(site); Weed(); return true;
        }
    }
}
