using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    // Standalone check only. Scrub the same PlayableGraph the player uses, including every
    // original key interval. Compare triangle edges to their lengths in the imported rest pose.
    public sealed partial class CharacterCheck : MonoBehaviour
    {
        public Figure[] figures;
        public GameObject jian, scabbard;
        public bool includeWorld;
        Mesh baked;
        readonly List<Vector3> points = new List<Vector3>();
        Camera eye;
        Texture2D image;
        string destination;
        int failures;

        sealed class Surface
        {
            public SkinnedMeshRenderer skin;
            public Vector3[] rest;
            public struct Edge { public int a, b; public float length; public bool lower; }
            public Edge[] edges;
            public void Prepare(int[] ids)
            {
                var seen = new HashSet<long>();
                var list = new List<Edge>();
                for (int i = 0; i < ids.Length; i++)
                {
                    int a = ids[i], b = ids[i % 3 == 2 ? i - 2 : i + 1];
                    if (!seen.Add(((long)Mathf.Min(a,b) << 32) | (uint)Mathf.Max(a,b))) continue;
                    list.Add(new Edge { a = a, b = b, length = Vector3.Distance(rest[a], rest[b]),
                        lower = Mathf.Min(rest[a].y, rest[b].y) < floor + height * .52f });
                }
                edges = list.ToArray();
            }
            public float height, floor;
        }

        IEnumerator Start()
        {
            if (includeWorld && (Route.Flag("-combat-check") || Route.Flag("-sparring")))
            {
                yield return Combat();
                yield break;
            }
            if (includeWorld && Route.Flag("-gameplay-check")) { yield return Gameplay(); yield break; }
            if (includeWorld && !Route.Flag("-character-check")) { SceneManager.LoadScene("Foothills"); yield break; }
            baked = new Mesh(); Application.logMessageReceived += Record;
            destination = Route.Arg("-out") ?? Path.Combine(Application.persistentDataPath, "character-check");
            Directory.CreateDirectory(destination);
            eye = new GameObject("Camera").AddComponent<Camera>();
            Time.timeScale = 0; // The graph advances only to the requested samples.
            eye.orthographic = true;
            eye.clearFlags = CameraClearFlags.SolidColor;
            eye.backgroundColor = Color.gray;
            eye.tag = "MainCamera";
            eye.targetTexture = new RenderTexture(320, 384, 24);
            eye.targetTexture.Create();
            image = new Texture2D(320, 384, TextureFormat.RGB24, false);
            eye.nearClipPlane = .001f;
            Application.runInBackground = true;
            eye.allowHDR = false;
            eye.allowMSAA = false;
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight = Color.white * .72f;
            var light = new GameObject("Key").AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(32, 150, 0);
            light.intensity = 1.45f;
            yield return null;
            if (Route.Flag("-shoulders"))
            {
                yield return Shoulders();
                yield break;
            }
            if (Route.Flag("-transitions"))
            {
                yield return Transitions();
                yield break;
            }
            int count = 0, expected = 0;
            using (var report = new StreamWriter(Path.Combine(destination, "clips.csv")))
            {
                report.WriteLine("model,clip,seconds,samples,peakLowerExtraPct,peakUpperExtraPct,motionPct,phase");
                foreach (var fig in figures)
                {
                    expected += fig.clips.Length;
                    if (fig.clips.Length == 0) Debug.LogError("Missing clips on " + fig.name);
                    fig.gameObject.SetActive(true);
                    var surfaces = new List<Surface>();
                    foreach (var skin in fig.GetComponentsInChildren<SkinnedMeshRenderer>())
                    {
                        skin.updateWhenOffscreen = true;
                        skin.quality = SkinQuality.Bone4;
                        skin.BakeMesh(baked);
                        var surface = new Surface { skin = skin, rest = baked.vertices,
                            height = baked.bounds.size.y, floor = baked.bounds.min.y };
                        surface.Prepare(baked.triangles);
                        surfaces.Add(surface);
                        if (skin.name.EndsWith("_far")) skin.enabled = false;
                    }
                    surfaces.Sort((a, b) => b.rest.Length.CompareTo(a.rest.Length));
                    foreach (var clip in fig.clips)
                    {
                        try { Measure(fig, clip, surfaces, report); }
                        catch (System.Exception ex) { Debug.LogException(ex); continue; }
                        yield return null;
                        try { Capture(fig.name + "_" + clip.name); count++; }
                        catch (System.Exception ex) { Debug.LogException(ex); }
                        report.Flush();
                    }
                    fig.gameObject.SetActive(false);
                }
            }
            if (expected == 0 || count != expected) Debug.LogError($"Captured {count} of {expected} clips");
            string summary = $"{figures.Length} models, {count} clips, {failures} failures";
            File.WriteAllText(Path.Combine(destination, "result.txt"), summary);
            Debug.Log(summary);
            Application.Quit(failures == 0 ? 0 : 1);
        }

        void Record(string msg, string stack, LogType type)
        {
            if (type == LogType.Error || type == LogType.Exception || type == LogType.Assert) failures++;
        }

        void Measure(Figure fig, AnimationClip clip, List<Surface> surfaces, StreamWriter report)
        {
            if (surfaces.Count == 0 || clip.length <= 0 || !fig.Has(clip.name)) throw new System.Exception(fig.name + " missing " + clip.name);
            int frames = Mathf.CeilToInt(clip.length * Mathf.Max(30, clip.frameRate));
            float lower = 0, upper = 0, motion = 0, worst = -1, phase = 0;
            Vector3[] first = null;
            for (int i = 0; i <= frames; i++)
            {
                float t = i / (float)frames;
                fig.BeginLoop(clip.name, t);
                float low = 0, high = 0;
                foreach (var s in surfaces)
                {
                    s.skin.BakeMesh(baked);
                    baked.GetVertices(points);
                    if (points.Count != s.rest.Length || points.Count == 0) throw new System.Exception("Mesh changed " + fig.name);
                    bool body = s == surfaces[0];
                    if (body && first == null) first = points.ToArray();
                    for (int j = 0; j < points.Count; j++)
                    {
                        if (!(points[j].sqrMagnitude < float.PositiveInfinity)) throw new System.Exception("Invalid vertex " + fig.name);
                        if (body) motion = Mathf.Max(motion, (points[j] - first[j]).sqrMagnitude / (s.height * s.height));
                    }
                    if (s.skin.name.EndsWith("_far") || s.rest.Length < 1000) continue;
                    foreach (var edge in s.edges)
                    {
                        float dx = points[edge.a].x - points[edge.b].x;
                        float dy = points[edge.a].y - points[edge.b].y;
                        float dz = points[edge.a].z - points[edge.b].z;
                        float extra = (Mathf.Sqrt(dx * dx + dy * dy + dz * dz) - edge.length) / s.height;
                        if (edge.lower) low = Mathf.Max(low, extra); else high = Mathf.Max(high, extra);
                    }
                }
                lower = Mathf.Max(lower, low); upper = Mathf.Max(upper, high);
                if (Mathf.Max(low, high) > worst) { worst = Mathf.Max(low, high); phase = t; }
            }
            if (!(motion > 0)) Debug.LogError("Frozen " + fig.name + " " + clip.name);
            report.WriteLine(System.FormattableString.Invariant($"{fig.name},{clip.name},{clip.length:F4},{frames + 1},{lower * 100:F3},{upper * 100:F3},{Mathf.Sqrt(motion) * 100:F3},{phase:F4}"));
            fig.BeginLoop(clip.name, phase);
            var bounds = new Bounds();
            bool started = false;
            foreach (var s in surfaces)
            {
                if (!s.skin.enabled) continue;
                // In a scaled armature the default bake has already applied
                // scale. Ask for local coordinates before TransformPoint.
                s.skin.BakeMesh(baked, true);
                baked.GetVertices(points);
                foreach (var p in points)
                {
                    var world = s.skin.transform.TransformPoint(p);
                    if (!started) { bounds = new Bounds(world, Vector3.zero); started = true; }
                    bounds.Encapsulate(world);
                }
            }
            // Include the projected depth of extended arms, especially during a roll or swim.
            eye.orthographicSize = Mathf.Max(bounds.size.y * .56f, (bounds.size.x * .92f + bounds.size.z * .39f) * .65f);
            eye.transform.position = bounds.center + new Vector3(.42f, .05f, 1f) * eye.orthographicSize * 4;
            eye.transform.LookAt(bounds.center);
            eye.farClipPlane = Mathf.Max(10, eye.orthographicSize * 10);
        }

        IEnumerator Shoulders()
        {
            int count = 0;
            foreach (var fig in figures)
            {
                fig.gameObject.SetActive(true);
                var neck = Figure.Find(fig.transform, "Neck") ?? Figure.Find(fig.transform, "neck");
                var hips = Figure.Find(fig.transform, "Hips");
                foreach (var skin in fig.GetComponentsInChildren<SkinnedMeshRenderer>())
                {
                    skin.updateWhenOffscreen = true;
                    skin.enabled = !skin.name.EndsWith("_far");
                }
                foreach (string clip in new[] { "Stand", "Walk", "Run", "Talk", "Flinch", "JumpAir" })
                {
                    if (!fig.Has(clip)) continue;
                    fig.BeginLoop(clip, clip == "Stand" ? 0 : .5f);
                    yield return null;
                    if (!neck || !hips) { Debug.LogError("Missing spine " + fig.name); break; }
                    float length = Vector3.Distance(neck.position, hips.position);
                    eye.orthographicSize = length * 1.27f;
                    var focus = Vector3.Lerp(hips.position, neck.position, .65f);
                    foreach (var direction in new[] { Vector3.right, new Vector3(-.6f, .1f, -1) })
                    {
                        eye.transform.position = focus + direction * length * 5;
                        eye.transform.LookAt(focus);
                        Capture(fig.name + "_" + clip + (direction.x > 0 ? "_side" : "_back"));
                        count++;
                    }
                }
                fig.gameObject.SetActive(false);
            }
            File.WriteAllText(Path.Combine(destination, "result.txt"), $"{figures.Length} models, {count} views, {failures} failures");
            Application.Quit(failures == 0 ? 0 : 1);
        }

        IEnumerator Transitions()
        {
            int pairs = 0, returns = 0, transfers = 0;
            using var csv = new StreamWriter(Path.Combine(destination, "transitions.csv"));
            csv.WriteLine("model,gear,source,destination,midWeight,endWeight");
            foreach (var fig in figures)
            {
                fig.gameObject.SetActive(true);
                var skins = fig.GetComponentsInChildren<SkinnedMeshRenderer>();
                foreach (var skin in skins) skin.updateWhenOffscreen = true;
                Walker wearer = null;
                if (fig.name.StartsWith("player-"))
                {
                    wearer = new GameObject("Test outfit").AddComponent<Walker>();
                    wearer.enabled = false;
                    wearer.sword = Instantiate(jian).transform;
                    wearer.scabbard = Instantiate(scabbard).transform;
                    wearer.SetFigure(fig);
                }
                for (int state = 0; state < (wearer ? 2 : 1); state++)
                {
                    bool drawn = state == 1;
                    string gear = wearer ? (drawn ? "drawn" : "belt") : "none";
                    if (wearer) wearer.Sheath(!drawn);
                    var hand = Figure.Find(fig.transform, "SwordHand");
                    var hip = Figure.Find(fig.transform, "SwordHip");
                    foreach (var from in fig.clips)
                    {
                        foreach (var to in fig.clips)
                        {
                            fig.BeginLoop(from.name, from == to ? .99f : .6f);
                            float fade = to.name == "Walk" || to.name == "Run" ? .18f : .25f;
                            fig.Loop(to.name, fade);
                            float mid = 0;
                            for (int k = 1; k <= 6; k++)
                            {
                                fig.SampleBlend(fade / 6);
                                if (k == 3) mid = fig.Contribution(to.name);
                                foreach (var skin in skins)
                                {
                                    skin.BakeMesh(baked);
                                    var bounds = baked.bounds;
                                    if (!(bounds.size.sqrMagnitude > 0 && bounds.max.sqrMagnitude < float.PositiveInfinity))
                                        Debug.LogError("Invalid blend mesh " + fig.name + from.name + to.name);
                                }
                                if (wearer) CheckGear(wearer, hand, hip, drawn);
                            }
                            float end = fig.Contribution(to.name);
                            if (!(Mathf.Abs(mid - (from == to ? 1 : .5f)) < .001f && end > .999f))
                                Debug.LogError("Bad blend " + fig.name + from.name + to.name);
                            csv.WriteLine(System.FormattableString.Invariant($"{fig.name},{gear},{from.name},{to.name},{mid:F3},{end:F3}"));
                            pairs++;
                        }
                        csv.Flush();
                        yield return null;
                    }
                    if (!wearer) continue;
                    foreach (var loop in new[] { "Idle", "Walk", "Run", "Kneel" })
                    {
                        foreach (var action in fig.clips)
                        {
                            fig.BeginLoop(loop, .3f);
                            fig.Once(action.name);
                            fig.Loop(loop);
                            for (int i = 0; i < (action.length + .25f) * 60; i++)
                            {
                                fig.SampleBlend(1f / 60);
                                CheckGear(wearer, hand, hip, drawn);
                            }
                            if (fig.Busy || fig.Contribution(loop) < .999f) Debug.LogError("No return " + action.name);
                            returns++;
                        }
                        foreach (int hz in new[] { 15, 30, 60, 120 })
                        {
                            wearer.Sheath(!drawn);
                            fig.BeginLoop(loop, .3f);
                            wearer.ToggleSword();
                            int swaps = 0;
                            for (int i = 0; i < 2 * hz; i++)
                            {
                                fig.SampleBlend(1f / hz);
                                bool previous = wearer.Drawn;
                                wearer.LateUpdate();
                                if (previous != wearer.Drawn)
                                {
                                    swaps++;
                                    float distance = Vector3.Distance(hand.position, hip.position);
                                    Debug.Log($"Transfer {fig.name} {loop} {gear} {hz}Hz gap {distance:F3}");
                                    if (distance > .025f || Vector3.Angle(hand.up, hip.up) > 7f)
                                        Debug.LogError("Missed hand contact " + fig.name + loop);
                                }
                                CheckGear(wearer, hand, hip, wearer.Drawn);
                            }
                            if (swaps != 1 || wearer.Drawn == drawn || fig.Busy) Debug.LogError("Bad transfer " + loop);
                            transfers++;
                            wearer.Sheath(!drawn);
                        }
                        // An interrupted transfer must not fire on a later unrelated clip.
                        fig.BeginLoop(loop, .4f);
                        wearer.ToggleSword();
                        fig.SampleBlend(.08f);
                        fig.Once("Flinch");
                        for (int i = 0; i < 90; i++)
                        {
                            fig.SampleBlend(1f / 60);
                            wearer.LateUpdate();
                            CheckGear(wearer, hand, hip, drawn);
                        }
                        if (wearer.Drawn != drawn || fig.Busy) Debug.LogError("Interrupted transfer " + loop);
                    }
                    foreach (var clip in fig.clips)
                    {
                        fig.BeginLoop(clip.name, .6f);
                        Frame(skins, wearer);
                        yield return null;
                        Capture(fig.name + "_" + gear + "_" + clip.name);
                    }
                }
                if (wearer) Destroy(wearer.gameObject);
                fig.gameObject.SetActive(false);
            }
            string summary = $"{pairs} blends, {returns} returns, {transfers} transfers, {failures} failures";
            File.WriteAllText(Path.Combine(destination, "result.txt"), summary);
            Debug.Log(summary);
            Application.Quit(failures == 0 ? 0 : 1);
        }

        static void CheckGear(Walker w, Transform hand, Transform hip, bool drawn)
        {
            if (!hand || !hip || w.sword.parent != (drawn ? hand : hip) || w.scabbard.parent != hip ||
                !(w.sword.localPosition.sqrMagnitude < 1e-6f && w.scabbard.localPosition.sqrMagnitude < 1e-6f) ||
                !w.sword.gameObject.activeInHierarchy || !w.scabbard.gameObject.activeInHierarchy ||
                !(w.sword.position.sqrMagnitude < float.PositiveInfinity && w.scabbard.position.sqrMagnitude < float.PositiveInfinity))
                Debug.LogError("Detached equipment " + w.figure.name);
        }

        void Frame(SkinnedMeshRenderer[] skins, Walker wearer)
        {
            var bounds = new Bounds();
            foreach (var skin in skins)
            {
                skin.BakeMesh(baked, true);
                baked.GetVertices(points);
                foreach (var p in points) bounds.Encapsulate(skin.transform.TransformPoint(p));
            }
            foreach (var r in wearer.figure.GetComponentsInChildren<MeshRenderer>()) bounds.Encapsulate(r.bounds);
            eye.orthographicSize = Mathf.Max(bounds.size.y * .56f, (bounds.size.x * .92f + bounds.size.z * .39f) * .65f);
            eye.transform.position = bounds.center + new Vector3(.42f, .05f, 1f) * eye.orthographicSize * 4;
            eye.transform.LookAt(bounds.center);
        }

        void Capture(string name)
        {
            var previous = RenderTexture.active;
            RenderTexture.active = eye.targetTexture;
            GL.Clear(true, true, Color.black);
            RenderTexture.active = previous;
            RenderPipeline.SubmitRenderRequest(eye, new RenderPipeline.StandardRequest { destination = eye.targetTexture });
            RenderTexture.active = eye.targetTexture;
            image.ReadPixels(new Rect(0, 0, image.width, image.height), 0, 0);
            RenderTexture.active = previous;
            File.WriteAllBytes(Path.Combine(destination, name + ".png"), image.EncodeToPNG());
            var pixels = image.GetPixels32();

            if (System.Array.TrueForAll(pixels, c => c.Equals(pixels[0]))) throw new System.Exception("Blank frame " + name + " " + pixels[0]);
        }
    }
}
