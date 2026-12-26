// Everything that lies out in the rain gets wet, not only the earth: paving, awnings, crates, steps and roofs darken and shine a little, and what is under a roof
// stays dry. One thin coat laid over the finished picture (Resources/WetCoat.shader), which asks the same map of what is overhead as the rain does (Weather.cs).
// It is drawn only while something is wet. It starts itself; nothing is saved. -nowetcoat leaves it out.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    public sealed class WetCoat : MonoBehaviour
    {
        static readonly int Much = Shader.PropertyToID("_CoatMuch"); Material coat; Mesh sheet; float much;

        public static WetCoat Here { get; private set; }
        /// <summary>For the checks: how wet it shows now, and a way to have none.</summary>
        public float Shown { get { return none ? 0f : much; } }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Wet coat"); DontDestroyOnLoad(go); Here = go.AddComponent<WetCoat>(); Here.none = Route.Flag("-nowetcoat");
        }

        void Awake()
        {
            var shader = Resources.Load<Shader>("WetCoat"); if (shader == null) { Debug.LogError("[Weather] the wet coat's shader is not in this build"); enabled = false; return; }
            coat = new Material(shader) { name = "Wet coat" }; sheet = new Mesh { name = "Wet coat" }; sheet.SetVertices(new[] { new Vector3(-1f, -1f, 0f), new Vector3(-1f, 3f, 0f), new Vector3(3f, -1f, 0f) }); sheet.SetTriangles(new[] { 0, 1, 2 }, 0); sheet.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f); sheet.UploadMeshData(true);
        }

        void OnDestroy() { if (coat != null) Destroy(coat); if (sheet != null) Destroy(sheet); if (Here == this) Here = null; }

        void LateUpdate()
        {
            var sky = Weather.Here; var eye = Camera.main; bool may = sky != null && eye != null && Underground.Now == null && !LandColours.Snowy(eye.transform.position); // on snow nothing looks wet
            much = may ? Mathf.Abs(much - sky.Wet) > 0.5f && sky.Wet > 0f ? sky.Wet : Mathf.MoveTowards(much, sky.Wet, Time.deltaTime * 0.5f) : Mathf.MoveTowards(much, 0f, Time.deltaTime); if (none || much < 0.02f || Underground.Now != null) return;
            coat.SetFloat(Much, much); Graphics.RenderMesh(new RenderParams(coat) { worldBounds = new Bounds(eye != null ? eye.transform.position : Vector3.zero, Vector3.one * 80f), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }, sheet, 0, Matrix4x4.identity);
        }
    }
}
