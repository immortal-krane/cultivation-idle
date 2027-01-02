// The Pool Without a Reflection (Soul Valley). Its water shows everything that stands round it, and the sky, and the beast one came with.
// Only the one who looks into it is not there.
//
// A second eye looks from as far under the water as the first is over it, and what it sees is laid on the water (Resources/PoolMirror.shader).
// It is open only while somebody is near and the pool is in view. For that eye alone the cultivator is not drawn, nor what they
// ride and carry; and the woods stand as their far pictures, since their real models are drawn for the first eye only (Wilds.cs).
// -nopool plays without it. Nothing is asked, given or saved.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.Game
{
    public class StillPool : Wonders.Wonder
    {
        /// <summary>The Black Pool (BlackPool.cs) is one of these too: another width, another place, with dark water of its own under what shows, and with the one who looks.</summary>
        protected virtual float Wide { get { return 4.55f; } }
        protected virtual float Seen { get { return 24f; } }
        protected virtual float Whole { get { return 17f; } }
        protected virtual float Farthest { get { return 1500f; } }
        protected virtual bool Yours_ { get { return ShowsYou; } }
        protected Vector3 mid; protected Material Paint { get { return paint; } }
        protected const float Over = 0.045f; // Wide, Over, Seen, Whole: the water's half width; how far over the solid under it; it begins to show, and shows in full, this near
        static readonly int SeesId = Shader.PropertyToID("_PoolSees"), SeenId = Shader.PropertyToID("_Seen"), ShowId = Shader.PropertyToID("_Show"), WildId = Shader.PropertyToID("_WildSight");

        /// <summary>For the checks and for measuring: no mirror; and one that shows the cultivator too.</summary>
        public static bool Off, ShowsYou;
        public static StillPool Here { get; private set; }
        /// <summary>For the checks: whether the second eye is open, its picture, how much of it shows, and the water's height.</summary>
        public bool Open { get { return eye != null && eye.enabled; } }
        public RenderTexture Picture { get { return picture; } }
        public float Shows { get; private set; }
        public float Level { get; protected set; }

        Camera eye; RenderTexture picture; Material paint; Mesh disc; MeshRenderer face; bool listening, hidden; float look; Vector4 wild;
        readonly List<Renderer> yours = new List<Renderer>(); readonly List<bool> was = new List<bool>(); readonly Plane[] view = new Plane[6];

        public override float Reach { get { return 40f; } }

        /// <summary>Where the water lies: its middle and its height.</summary>
        protected virtual void Find()
        {
            RaycastHit hit; // the pool itself, not the ground it will stand on
            if (!Physics.Raycast(at + Vector3.up * 3f, Vector3.down, out hit, 5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || hit.collider is TerrainCollider) throw new Wonders.NotYet();
            Level = hit.point.y + Over; mid = at; Off |= Route.Flag("-nopool"); Here = this;
        }

        public override void Begin()
        {
            Find();
            var shader = Resources.Load<Shader>("PoolMirror"); if (shader == null) { Debug.LogWarning("[Pool] its shader is not in the game"); return; }
            paint = new Material(shader) { hideFlags = HideFlags.DontSave }; disc = Disc(Wide);
            var go = new GameObject("still water", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.transform.position = new Vector3(mid.x, Level, mid.z);
            go.GetComponent<MeshFilter>().sharedMesh = disc; face = go.GetComponent<MeshRenderer>(); face.sharedMaterial = paint; face.shadowCastingMode = ShadowCastingMode.Off; face.receiveShadows = false; face.enabled = false;

            var e = new GameObject("the eye under the water"); e.transform.SetParent(root, false); eye = e.AddComponent<Camera>(); eye.enabled = false; eye.depth = -50f; eye.allowMSAA = false; eye.allowHDR = true; eye.useOcclusionCulling = false;
            var more = eye.GetUniversalAdditionalCameraData(); more.renderShadows = false; more.renderPostProcessing = false; more.antialiasing = AntialiasingMode.None;
            RenderPipelineManager.beginCameraRendering += Before; RenderPipelineManager.endCameraRendering += After; listening = true;
        }

        public override void Tick(float dt, float near, float hour)
        {
            if (hidden) After(default, eye); // never left unseen, whatever became of that picture
            if (eye == null) return;
            Shows = Off || Underground.Now != null ? 0f : Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(Seen, Whole, near)); bool on = false; var main = Camera.main;
            if (Shows > 0f && main != null && main.transform.position.y > Level + 0.1f)
            {
                GeometryUtility.CalculateFrustumPlanes(main, view); // wider than it is: the view may turn before this frame is drawn
                on = GeometryUtility.TestPlanesAABB(view, new Bounds(new Vector3(mid.x, Level, mid.z), new Vector3(Wide * 2f + 5f, 3f, Wide * 2f + 5f)));
            }
            if (on)
            {
                int part = Settings.Preset == 0 ? 2 : 3, w = Mathf.Max(64, main.pixelWidth / part), h = Mathf.Max(64, main.pixelHeight / part);
                if (picture == null || picture.width != w || picture.height != h)
                {
                    Drop(); picture = new RenderTexture(w, h, 24, RenderTextureFormat.DefaultHDR) { name = "still pool", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.DontSave };
                    eye.targetTexture = picture; paint.SetTexture(SeenId, picture);
                }
                if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.25f; Yours(main); }
                paint.SetFloat(ShowId, Shows);
            }
            if (eye.enabled != on) { eye.enabled = on; if (!on) yours.Clear(); }
            Face(face, on, near);
        }

        /// <summary>Whether its water is drawn: here only while something shows in it, for the pool's own stone lies under it.</summary>
        protected virtual void Face(MeshRenderer face, bool open, float near) { if (face.enabled != open) face.enabled = open; }

        /// <summary>The cultivator, all they wear and hold, and what they ride: whatever hangs under the one the camera follows.</summary>
        void Yours(Camera main)
        {
            yours.Clear(); var follow = main.GetComponent<FollowCamera>(); if (follow != null && follow.target != null) follow.target.GetComponentsInChildren(true, yours);
        }

        /// <summary>Just before the second eye looks: the first has settled for this frame, and this one is set under it.</summary>
        void Before(ScriptableRenderContext context, Camera cam)
        {
            if (cam != eye || eye == null) return; var main = Camera.main; if (main == null) return;
            var t = main.transform; Vector3 p = t.position, f = t.forward, u = t.up; p.y = 2f * Level - p.y; f.y = -f.y; u.y = -u.y;
            eye.transform.SetPositionAndRotation(p, Quaternion.LookRotation(f, u)); // no left and right are changed here: the shader finds its place in the picture by the water's own points
            eye.clearFlags = main.clearFlags; eye.backgroundColor = main.backgroundColor; eye.cullingMask = main.cullingMask; eye.nearClipPlane = main.nearClipPlane; eye.farClipPlane = Mathf.Min(main.farClipPlane, Farthest);
            eye.ResetProjectionMatrix(); eye.fieldOfView = main.fieldOfView; eye.aspect = main.aspect;
            var from = eye.worldToCameraMatrix; var whole = eye.projectionMatrix * from; eye.cullingMatrix = whole; Shader.SetGlobalMatrix(SeesId, whole);
            // Nothing below the water's face: it would stand between.
            Vector3 on = from.MultiplyPoint(new Vector3(mid.x, Level + 0.02f, mid.z)), up = from.MultiplyVector(Vector3.up).normalized;
            eye.projectionMatrix = eye.CalculateObliqueMatrix(new Vector4(up.x, up.y, up.z, -Vector3.Dot(on, up)));

            wild = Shader.GetGlobalVector(WildId); Shader.SetGlobalVector(WildId, new Vector4(0f, wild.y, wild.z, wild.w));
            was.Clear(); for (int i = 0; i < yours.Count; i++) { var r = yours[i]; was.Add(r != null && r.forceRenderingOff); if (r != null && !Yours_) r.forceRenderingOff = true; }
            hidden = true;
        }

        void After(ScriptableRenderContext context, Camera cam)
        {
            if (cam != eye || !hidden) return; hidden = false; Shader.SetGlobalVector(WildId, wild);
            for (int i = 0; i < yours.Count && i < was.Count; i++) if (yours[i] != null) yours[i].forceRenderingOff = was[i];
        }

        public override void End()
        {
            if (hidden) After(default, eye);
            if (listening) { RenderPipelineManager.beginCameraRendering -= Before; RenderPipelineManager.endCameraRendering -= After; listening = false; }
            Drop(); if (paint != null) Object.Destroy(paint); if (disc != null) Object.Destroy(disc); if (Here == this) Here = null;
        }

        void Drop() { if (eye != null) eye.targetTexture = null; if (picture == null) return; picture.Release(); Object.Destroy(picture); picture = null; }

        static Mesh Disc(float wide)
        {
            const int N = 48; var v = new Vector3[N + 1]; var t = new int[N * 3];
            for (int i = 0; i < N; i++) { float a = i * Mathf.PI * 2f / N; v[i + 1] = new Vector3(Mathf.Sin(a) * wide, 0f, Mathf.Cos(a) * wide); t[i * 3] = 0; t[i * 3 + 1] = i + 1; t[i * 3 + 2] = (i + 1) % N + 1; }
            var m = new Mesh { name = "still pool", vertices = v, triangles = t, hideFlags = HideFlags.DontSave }; m.RecalculateBounds(); return m;
        }
    }
}
