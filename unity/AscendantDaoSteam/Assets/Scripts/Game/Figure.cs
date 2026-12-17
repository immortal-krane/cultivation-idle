// A model's own animation clips, played without an Animator Controller asset (Playables).
//
// glTFast imports each clip of the .glb by its name in the file (Idle, Walk, Run, SwordDraw,
// SwordSheathe, ...). The same names the web walk plays (src/world3d/playerModel.ts), so the two
// editions name the same motions. Clips are in place (no root motion): the controller moves the body.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Animations;
using UnityEngine.Playables;

namespace AscendantDao.Game
{
    [DisallowMultipleComponent]
    public sealed class Figure : MonoBehaviour
    {
        public AnimationClip[] clips;
        PlayableGraph graph;
        AnimationMixerPlayable mixer;
        readonly Dictionary<string, int> index = new Dictionary<string, int>();
        float[] weight;
        int target = -1;
        float fade = 0.2f;
        /// <summary>A one-shot (draw, sheathe, a strike) plays to its end, then the loop it interrupted returns.</summary>
        int once = -1;
        bool hold;
        int resume = -1;

        public bool Has(string name) { return index.ContainsKey(name); }

        readonly Dictionary<int, int> again = new Dictionary<int, int>();
        bool rising; // the kneeling clip on its way back

        void Doubled()
        {
            if (clips == null) return; var all = new List<AnimationClip>(clips); foreach (var c in clips) if (c != null && Motions.Repeats(c.name)) all.Add(c);
            if (all.Count > clips.Length) clips = all.ToArray();
        }

        /// <summary>One stroke of many (Motions.cs): a fresh one blends in over the last, whose end it need not wait for.</summary>
        public bool Stroke(string name, float blend = 0.12f, float speed = 1f)
        {
            int i, two; if (!index.TryGetValue(name, out i)) return false;
            if (target != i || !again.TryGetValue(i, out two)) return Once(name, blend, speed);
            index[name] = two; again[two] = i; bool did = Once(name, blend, speed); index[name] = i; return did;
        }

        /// <summary>The kneeling clip gets up again at its end: held to its middle, to and fro, they stay on their knees.</summary>
        float Knelt(int i, float speed)
        {
            if (clips[i].length < 4.5f) return speed; // the townsfolk's own is another clip
            double t = mixer.GetInput(i).GetTime(); if (weight[i] == 0 || t < 1.3) rising = false; else if (t > 3.7) rising = true;
            return rising ? -0.8f * speed : speed;
        }

        void Awake()
        {
            var animator = GetComponentInChildren<Animator>();
            if (animator == null) animator = gameObject.AddComponent<Animator>();
            animator.applyRootMotion = false;
            graph = PlayableGraph.Create(name + " figure");
            graph.SetTimeUpdateMode(DirectorUpdateMode.GameTime);
            var output = AnimationPlayableOutput.Create(graph, "figure", animator);
            int first = clips == null ? 0 : clips.Length; Doubled(); int n = clips == null ? 0 : clips.Length;
            mixer = AnimationMixerPlayable.Create(graph, n);
            weight = new float[n];
            for (int i = 0; i < n; i++)
            {
                if (clips[i] == null) continue;
                if (i < first) index[clips[i].name] = i; else again[index[clips[i].name]] = i;
                var p = AnimationClipPlayable.Create(graph, clips[i]);
                p.SetApplyFootIK(false);
                graph.Connect(p, 0, mixer, i);
            }
            output.SetSourcePlayable(mixer);
            graph.Play();
        }

        /// <summary>Nobody has asked for a motion yet: rest rather than stand in the bind pose (arms out).
        /// The cultivator's model calls it Idle; the townsfolk's call it Stand.</summary>
        void Start()
        {
            if (target >= 0) return;
            if (Has("Idle")) Loop("Idle", 0);
            else if (Has("Stand")) Loop("Stand", 0);
        }

        void OnDestroy() { if (graph.IsValid()) graph.Destroy(); }

        /// <summary>Loop a clip, blending from what was playing.</summary>
        public void Loop(string name, float blend = 0.2f, float speed = 1f)
        {
            int i;
            if (!index.TryGetValue(name, out i)) return;
            if (name == "Kneel") speed = Knelt(i, speed);
            if (once >= 0)
            {
                resume = i;
                if (i != once) mixer.GetInput(i).SetSpeed(speed);
                return;
            }
            if (i == target) { mixer.GetInput(i).SetSpeed(speed); return; }
            if (weight[i] == 0) mixer.GetInput(i).SetTime(0);
            target = i;
            fade = blend;
            mixer.GetInput(i).SetSpeed(speed);
        }

        /// <summary>Play a clip once, then return to the loop. False when the model has no such clip.</summary>
        public bool Once(string name, float blend = 0.12f, float speed = 1f)
        {
            int i;
            if (!index.TryGetValue(name, out i)) return false;
            if (once < 0) resume = target >= 0 ? target :
                index.TryGetValue("Idle", out int idle) ? idle :
                index.TryGetValue("Stand", out int stand) ? stand : i;
            once = i; hold = false;
            target = i;
            fade = Mathf.Min(blend, clips[i].length * .45f);
            var p = mixer.GetInput(i);
            p.SetTime(0);
            p.SetSpeed(speed);
            return true;
        }

        /// <summary>The clip just begun stays at its end: one who has fallen does not get up again.</summary>
        public void Hold() { hold = once >= 0; }

        // A pooled body can still be midway through its last owner's gesture or blend.
        public void BeginLoop(string name, float phase)
        {
            if (!index.TryGetValue(name, out int i)) return;
            once = resume = -1;
            target = i;
            fade = 0;
            for (int k = 0; k < weight.Length; k++)
                mixer.SetInputWeight(k, weight[k] = k == i ? 1f : 0f);
            var input = mixer.GetInput(i);
            input.SetSpeed(1);
            input.SetTime(phase * clips[i].length);
            graph.Evaluate(0);
        }

        /// <summary>How far through a clip it is, 0 to 1 (0 when the model has no such clip).</summary>
        public float Through(string name)
        {
            int i; if (!index.TryGetValue(name, out i)) return 0f;
            return Mathf.Repeat((float)mixer.GetInput(i).GetTime() / Mathf.Max(0.01f, clips[i].length), 1f);
        }

        public bool Busy { get { return once >= 0; } }
        internal string TargetClip => target < 0 ? null : clips[target].name;

        void Update() => Blend(Time.deltaTime);

        internal void SampleBlend(float seconds)
        {
            Blend(seconds);
            graph.Evaluate(seconds);
        }

        internal float Contribution(string clip) => mixer.GetInputWeight(index[clip]);

        void Blend(float seconds)
        {
            if (hold && once >= 0) { var last = mixer.GetInput(once); if (last.GetTime() >= clips[once].length - 0.06f) last.SetSpeed(0); }
            else if (once >= 0 && mixer.GetInput(once).GetTime() >= clips[once].length - fade)
            {
                once = -1;
                target = resume;
            }
            float step = fade <= 0 ? 1 : seconds / fade;
            float total = 0;
            for (int i = 0; i < weight.Length; i++)
            {
                weight[i] = Mathf.MoveTowards(weight[i], i == target ? 1 : 0, step);
                total += weight[i];
            }
            for (int i = 0; i < weight.Length; i++) mixer.SetInputWeight(i, total > 0 ? weight[i] / total : 0);
        }

        /// <summary>A node of the model by its name in the .glb (a socket: SwordHand, SwordHip).</summary>
        public static Transform Find(Transform root, string name)
        {
            if (root.name == name) return root;
            for (int i = 0; i < root.childCount; i++)
            {
                var hit = Find(root.GetChild(i), name);
                if (hit != null) return hit;
            }
            return null;
        }
    }
}
