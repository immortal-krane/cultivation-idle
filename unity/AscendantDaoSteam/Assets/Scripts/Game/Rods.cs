// The iron rods on the roofs of the Heavenly Thunder Monastery: in a storm the lightning comes to one of them now and then, never to
// anybody. One bolt at a time, thin and gone in a fifth of a second; the picture itself never flashes, and the thunder comes as late as
// it is far. The world builder says where the tips are (Editor/LandParts.cs).
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Rods : MonoBehaviour
    {
        public Vector3[] tips = new Vector3[0];
        const float Near = 260f, Least = 9f, Lasts = 0.2f;
        static float last = -99f; // of all of them together: two houses are not struck in one breath
        static readonly Color Pale = new Color(0.86f, 0.92f, 1f, 1f);
        float next, struck = -1f, loud, thunder = -1f; Vector3 tip; Transform bolt; Light glow; Mesh mesh;

        void OnDestroy() { if (bolt != null) Destroy(bolt.gameObject); if (mesh != null) Destroy(mesh); }

        void Update()
        {
            if (struck >= 0f)
            {
                struck += Time.deltaTime; if (glow != null) glow.intensity = 9f * Mathf.Clamp01(1f - struck / Lasts);
                if (struck > Lasts) { struck = -1f; if (bolt != null) bolt.gameObject.SetActive(false); }
            }
            if (thunder >= 0f && (thunder -= Time.deltaTime) < 0f) { if (Soundscape.Here != null) Soundscape.Here.Play("heavy", loud, 0.42f); }
            if (Time.time < next) return; next = Time.time + 1f + Random.value; var sky = Weather.Here; var eye = Camera.main;
            if (tips.Length == 0 || sky == null || eye == null || sky.Now.kind != "storm" || sky.Falling < 0.3f || Time.time - last < Least || Random.value > 0.12f) return;
            var at = tips[Random.Range(0, tips.Length)]; float far = Vector3.Distance(at, eye.transform.position); if (far > Near) return;
            last = Time.time; Strike(at, far);
        }

        void Strike(Vector3 at, float far)
        {
            tip = at; struck = 0f; thunder = Mathf.Max(0.05f, far / 340f); loud = Mathf.Lerp(0.75f, 0.2f, far / Near);
            if (bolt == null)
            {
                var go = new GameObject("Bolt"); go.transform.SetParent(transform, true); bolt = go.transform; var from = Vector3.zero; var dice = new System.Random(tips.Length * 71 + 5);
                mesh = HandMesh.Asset("Bolt", h => { for (int i = 1; i <= 14; i++) { var to = new Vector3(((float)dice.NextDouble() - 0.5f) * 5f, i * 7f, ((float)dice.NextDouble() - 0.5f) * 5f) + new Vector3(i * 0.7f, 0, 0); h.Rod(from, to, 0.05f, 0.06f, Pale, Pale, 4); from = to; } });
                go.AddComponent<MeshFilter>().sharedMesh = mesh; var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, Pale * 3f); r.SetPropertyBlock(b);
                glow = new GameObject("Light").AddComponent<Light>(); glow.transform.SetParent(bolt, false); glow.transform.localPosition = Vector3.up * 1.5f; glow.type = LightType.Point; glow.range = 26f; glow.color = Pale; glow.shadows = LightShadows.None;
            }
            bolt.SetPositionAndRotation(tip, Quaternion.Euler(0, Random.value * 360f, 0)); bolt.gameObject.SetActive(true);
        }
    }
}
