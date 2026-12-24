// The jian's blade, seen edge on, is thinner than a point of the picture some steps away: it was caught at one point and
// missed at the next, and the ink (Shaders/Ink.shader) drew a small square round each point caught. Here a drawn blade is
// never thinner on the picture than a point and a half, so it is one line; and its steel is laid on once more after the
// ink, which is then round it and not on it. Close to, or seen from its flat side, it keeps its own shape.
// Only looks: the sword itself, and what it hits, are not touched.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(210)] // after the hand and the camera have moved
    public sealed class BladeLook : MonoBehaviour
    {
        const float Least = 1.5f, Most = 12f; // points of the picture; how many times its own thickness at the most
        MeshRenderer part; Mesh mesh; int steel; Bounds box; bool flatIsX;
        Material solid, after; Walker walker;

        void Start()
        {
            walker = GetComponentInParent<Walker>(); part = GetComponentInChildren<MeshRenderer>(true); if (part == null) return;
            var held = part.GetComponent<MeshFilter>(); mesh = held != null ? held.sharedMesh : null; if (mesh == null) return;
            // The blade is the longest of its parts, and lies along Z.
            for (int i = 0; i < mesh.subMeshCount; i++) { var b = mesh.GetSubMesh(i).bounds; if (b.size.z > box.size.z) { box = b; steel = i; } }
            var paints = part.sharedMaterials; if (box.size.z <= 0f || steel >= paints.Length || paints[steel] == null) { mesh = null; return; }
            flatIsX = box.size.x < box.size.y; solid = paints[steel];
            // Drawn after the ink lines, at the same depth, and always before the water, which dims what lies under it.
            after = new Material(solid) { name = solid.name + " after the ink", renderQueue = (int)RenderQueue.Transparent - 10 };
        }

        void LateUpdate()
        {
            if (mesh == null || !part.enabled || part.forceRenderingOff) return;
            if (walker != null && walker.scabbard != null && transform.parent == walker.scabbard.parent) return; // in its scabbard
            var cam = Camera.main; if (cam == null) return;
            var at = part.localToWorldMatrix; var middle = at.MultiplyPoint3x4(box.center); var eye = cam.transform.position - middle; float away = eye.magnitude; if (away < 0.01f) return;
            Vector3 thin = at.MultiplyVector(flatIsX ? Vector3.right : Vector3.up), wide = at.MultiplyVector(flatIsX ? Vector3.up : Vector3.right);
            float t = thin.magnitude * (flatIsX ? box.size.x : box.size.y), w = wide.magnitude * (flatIsX ? box.size.y : box.size.x);
            float edgeOn = Mathf.Abs(Vector3.Dot(eye, wide.normalized)), flatOn = Mathf.Abs(Vector3.Dot(eye, thin.normalized)), both = Mathf.Sqrt(edgeOn * edgeOn + flatOn * flatOn);
            float thicker = 1f;
            if (both > away * 0.05f)
            {
                var urp = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; float tall = Mathf.Max(1f, cam.pixelHeight * (urp != null ? urp.renderScale : 1f));
                float least = Least * 2f * away * Mathf.Tan(cam.fieldOfView * 0.5f * Mathf.Deg2Rad) / tall;
                if (w * flatOn / both < least) thicker = Mathf.Clamp(least * both / Mathf.Max(1e-5f, t * edgeOn), 1f, Most);
            }
            at *= Matrix4x4.Scale(flatIsX ? new Vector3(thicker, 1f, 1f) : new Vector3(1f, thicker, 1f));
            Lay(solid, at, middle); Lay(after, at, middle);
        }

        void Lay(Material paint, Matrix4x4 at, Vector3 middle)
        {
            var how = new RenderParams(paint) { layer = part.gameObject.layer, renderingLayerMask = part.renderingLayerMask, worldBounds = new Bounds(middle, Vector3.one * 6f), receiveShadows = part.receiveShadows, shadowCastingMode = ShadowCastingMode.Off, lightProbeUsage = part.lightProbeUsage, reflectionProbeUsage = part.reflectionProbeUsage };
            Graphics.RenderMesh(how, mesh, steel, at);
        }

        void OnDestroy() { if (after != null) Destroy(after); }
    }
}
